<?php
// Quick end-to-end local test via built-in server
$cmd = 'php -S 127.0.0.1:8093 router.php';
$descriptorspec = [0=>['pipe','r'],1=>['pipe','w'],2=>['pipe','w']];
$proc = proc_open($cmd,$descriptorspec,$pipes,__DIR__);
usleep(800000);
function hit($method,$url,$body=null,$token=null){
  $ch=curl_init($url); curl_setopt($ch,CURLOPT_RETURNTRANSFER,true); curl_setopt($ch,CURLOPT_CUSTOMREQUEST,$method);
  $h=['Accept: application/json']; if($body!==null){ $p=json_encode($body); curl_setopt($ch,CURLOPT_POSTFIELDS,$p); $h[]='Content-Type: application/json'; }
  if($token) $h[]='Authorization: Bearer '.$token; curl_setopt($ch,CURLOPT_HTTPHEADER,$h); $r=curl_exec($ch); $s=curl_getinfo($ch,CURLINFO_HTTP_CODE); curl_close($ch); return [$s,$r];
}
$base='http://127.0.0.1:8093';
foreach(['/api/settings/public','/api/chatbot/config'] as $p){ [$s,$r]=hit('GET',$base.$p); echo "GET $p => $s\n"; }
[$s,$r]=hit('POST',$base.'/api/chatbot/message',['message'=>'hello']);
echo "POST /api/chatbot/message => $s\n";
$em='test+'.time().'@example.test';
[$s,$r]=hit('POST',$base.'/api/auth/register',['name'=>'Test User','email'=>$em,'password'=>'Passw0rd!123','password_confirmation'=>'Passw0rd!123']);
echo "POST /api/auth/register => $s ".substr($r,0,120)."\n";
[$s,$r]=hit('POST',$base.'/api/auth/register',['name'=>'Test User','email'=>$em,'password'=>'Passw0rd!123','password_confirmation'=>'Passw0rd!123']);
echo "POST /api/auth/register dup => $s\n";
[$s,$r]=hit('POST',$base.'/api/auth/login',['email'=>$em,'password'=>'Passw0rd!123']);
echo "POST /api/auth/login valid => $s\n"; $j=json_decode($r,true); $tok=$j['token']??null;
[$s,$r]=hit('POST',$base.'/api/auth/login',['email'=>$em,'password'=>'wrongpass']);
echo "POST /api/auth/login invalid => $s\n";
[$s,$r]=hit('GET',$base.'/api/auth/me',null,$tok);
echo "GET /api/auth/me => $s\n";
[$s,$r]=hit('POST',$base.'/api/auth/logout',[], $tok);
echo "POST /api/auth/logout => $s\n";
proc_terminate($proc); proc_close($proc);
