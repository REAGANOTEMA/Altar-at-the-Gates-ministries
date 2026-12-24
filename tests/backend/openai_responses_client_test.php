<?php
declare(strict_types=1);

require_once __DIR__ . '/../../backend/services/OpenAIResponsesClient.php';

$response = [
    'status' => 'completed',
    'output' => [
        [
            'type' => 'message',
            'content' => [
                ['type' => 'output_text', 'text' => 'First sentence.'],
                ['type' => 'output_text', 'text' => 'Second sentence.'],
            ],
        ],
    ],
];
if (OpenAIResponsesClient::extractText($response) !== "First sentence.\nSecond sentence.") {
    throw new RuntimeException('Responses API output text blocks were not combined.');
}

$refusal = [
    'output' => [
        ['type' => 'message', 'content' => [['type' => 'refusal', 'refusal' => 'I cannot help with that request.']]],
    ],
];
if (OpenAIResponsesClient::extractText($refusal) !== 'I cannot help with that request.') {
    throw new RuntimeException('Responses API refusal text was not preserved.');
}

if (OpenAIResponsesClient::extractText(['output' => []]) !== '') {
    throw new RuntimeException('Empty Responses API output should remain empty.');
}

if (OpenAIResponsesClient::extractText(['output' => 'not-an-array']) !== '') {
    throw new RuntimeException('Malformed Responses API output should be handled safely.');
}

echo "OpenAI Responses API parser tests passed." . PHP_EOL;
