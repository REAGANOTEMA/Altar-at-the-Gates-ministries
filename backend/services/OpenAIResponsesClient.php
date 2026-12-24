<?php
declare(strict_types=1);

final class OpenAIResponsesClient {
    private const ENDPOINT = 'https://api.openai.com/v1/responses';
    private const MAX_RESPONSE_BYTES = 262144;

    /**
     * @return array{text:string,response_id:?string,input_tokens:int,output_tokens:int}
     */
    public static function create(
        string $apiKey,
        string $model,
        string $instructions,
        array $input,
        int $maxOutputTokens
    ): array {
        if (!function_exists('curl_init')) {
            throw new RuntimeException('OpenAI transport is unavailable.');
        }

        $payload = json_encode([
            'model' => $model,
            'instructions' => $instructions,
            'input' => $input,
            'max_output_tokens' => $maxOutputTokens,
            'store' => false,
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        if (!is_string($payload)) {
            throw new RuntimeException('Unable to encode OpenAI request.');
        }

        $curl = curl_init(self::ENDPOINT);
        if ($curl === false) {
            throw new RuntimeException('Unable to initialize OpenAI request.');
        }

        $responseBody = '';
        $responseTooLarge = false;
        $optionsSet = curl_setopt_array($curl, [
            CURLOPT_POST => true,
            CURLOPT_RETURNTRANSFER => false,
            CURLOPT_HTTPHEADER => [
                'Authorization: Bearer ' . $apiKey,
                'Content-Type: application/json',
                'Accept: application/json',
            ],
            CURLOPT_POSTFIELDS => $payload,
            CURLOPT_CONNECTTIMEOUT => 8,
            CURLOPT_TIMEOUT => 30,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_SSL_VERIFYHOST => 2,
            CURLOPT_WRITEFUNCTION => static function ($handle, string $chunk) use (&$responseBody, &$responseTooLarge): int {
                if (strlen($responseBody) + strlen($chunk) > self::MAX_RESPONSE_BYTES) {
                    $responseTooLarge = true;
                    return 0;
                }
                $responseBody .= $chunk;
                return strlen($chunk);
            },
        ]);
        if (!$optionsSet) {
            curl_close($curl);
            throw new RuntimeException('Unable to configure OpenAI request.');
        }

        $executed = curl_exec($curl);
        $httpStatus = (int)curl_getinfo($curl, CURLINFO_HTTP_CODE);
        $curlErrorNumber = curl_errno($curl);
        curl_close($curl);

        if ($responseTooLarge) {
            throw new RuntimeException('OpenAI response exceeded the size limit.');
        }
        if ($executed === false || $curlErrorNumber !== 0) {
            throw new RuntimeException('OpenAI request could not be completed.');
        }
        if ($httpStatus < 200 || $httpStatus >= 300) {
            throw new RuntimeException('OpenAI returned HTTP ' . $httpStatus . '.');
        }

        $data = json_decode($responseBody, true);
        if (!is_array($data) || !in_array($data['status'] ?? '', ['completed', 'incomplete'], true)) {
            throw new RuntimeException('OpenAI returned an invalid response.');
        }

        $text = self::extractText($data);
        if ($text === '') {
            throw new RuntimeException('OpenAI response did not contain text.');
        }

        $usage = is_array($data['usage'] ?? null) ? $data['usage'] : [];
        return [
            'text' => $text,
            'response_id' => isset($data['id']) && is_string($data['id']) ? $data['id'] : null,
            'input_tokens' => max(0, (int)($usage['input_tokens'] ?? 0)),
            'output_tokens' => max(0, (int)($usage['output_tokens'] ?? 0)),
        ];
    }

    public static function extractText(array $data): string {
        $parts = [];
        $output = $data['output'] ?? [];
        if (!is_array($output)) return '';
        foreach ($output as $item) {
            if (!is_array($item) || ($item['type'] ?? '') !== 'message') {
                continue;
            }
            $contentItems = $item['content'] ?? [];
            if (!is_array($contentItems)) continue;
            foreach ($contentItems as $content) {
                if (!is_array($content)) {
                    continue;
                }
                if (($content['type'] ?? '') === 'output_text' && is_string($content['text'] ?? null)) {
                    $parts[] = $content['text'];
                } elseif (($content['type'] ?? '') === 'refusal' && is_string($content['refusal'] ?? null)) {
                    $parts[] = $content['refusal'];
                }
            }
        }

        if (!$parts && is_string($data['output_text'] ?? null)) {
            $parts[] = $data['output_text'];
        }
        return trim(implode("\n", $parts));
    }
}
