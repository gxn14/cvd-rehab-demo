const endpoint = 'https://cvd-rehce-trial-iinyfkhpej.cn-beijing.fcapp.run/';
const get = id => document.getElementById(id);
const audio = get('remote-voice');
const status = get('call-status');
let call;

function closeCall(message) {
  if (!call) return;
  const old = call;
  call = null;
  old.abort.abort();
  clearTimeout(old.timeout);
  old.stream?.getTracks().forEach(track => track.stop());
  old.peer?.close();
  audio.srcObject = null;
  get('hear').hidden = true;
  get('connect').disabled = false;
  get('disconnect').hidden = true;
  status.textContent = message;
}

function send(session, action, input, parameters) {
  session.channel.send(JSON.stringify({
    header: { action, task_id: session.id, streaming: 'duplex' },
    payload: { input, parameters, task_group: 'aigc', task: 'multimodal-generation',
      function: 'generation', model: 'multimodal-dialog' }
  }));
}

function receive(session, data) {
  if (call !== session) return;
  let event;
  try { event = JSON.parse(data); } catch { return; }
  const output = event.payload?.output ?? event;
  const kind = output.event || event.header?.event || event.type;
  if (kind === 'task-failed' || kind === 'Error' || event.header?.error_code) {
    closeCall('百炼未能启动对话，请检查项目授权和可用额度。');
    return;
  }
  if (kind === 'Stopped' || kind === 'task-finished') return closeCall('本次通话已结束。');
  if (output.dialog_id) session.dialog = output.dialog_id;
  if (output.state === 'Listening') {
    status.textContent = '正在听，您可以直接说话。';
    if (!session.started && session.dialog) {
      session.started = true;
      send(session, 'continue-task', { directive:'RequestToRespond', type:'prompt',
        dialog_id:session.dialog, text:'开始测评' }, {});
      status.textContent = '已连接，正在等待小安开口。';
    }
  }
  if (kind === 'RespondingStarted' || output.state === 'Responding') {
    session.started = true;
    status.textContent = '小安正在说话。';
  }
  if (kind === 'RespondingContent' && typeof output.text === 'string') {
    get('caption').textContent = output.text;
  }
}

async function playAudio() {
  const current = call;
  try {
    await audio.play();
    get('hear').hidden = true;
  } catch {
    if (current && current === call) get('hear').hidden = false;
  }
}

get('voice-form').onsubmit = async event => {
  event.preventDefault();
  if (call) return;
  const code = get('access-code').value.trim();
  if (!/^[!-~]{16,128}$/.test(code)) {
    status.textContent = '请输入有效的个人试测口令。';
    return;
  }
  const session = { abort: new AbortController(), id: crypto.randomUUID().replaceAll('-', '') };
  call = session;
  get('connect').disabled = true;
  get('disconnect').hidden = false;
  get('caption').textContent = '';
  status.textContent = '请允许使用麦克风。';
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: {echoCancellation:true,noiseSuppression:true} });
    if (call !== session) {
      stream.getTracks().forEach(track => track.stop());
      return;
    }
    session.stream = stream;
    session.timeout = setTimeout(() => closeCall('本次短测已到时，麦克风已关闭。'), 60000);
    status.textContent = '正在连接百炼…';
    const peer = session.peer = new RTCPeerConnection();
    peer.onconnectionstatechange = () => {
      if (call === session && ['failed','closed'].includes(peer.connectionState)) closeCall('连接已断开。');
    };
    peer.ontrack = ({track}) => {
      if (session !== call) return;
      audio.srcObject = new MediaStream([track]);
      playAudio();
    };
    peer.addTrack(stream.getAudioTracks()[0],stream);
    const channel = session.channel = peer.createDataChannel('oai-events');
    channel.onmessage = event => receive(session,event.data);
    peer.ondatachannel = event => { event.channel.onmessage = channel.onmessage; };
    channel.onclose = () => { if (call === session) closeCall('通话已断开。'); };
    channel.onopen = () => {
      if (call !== session) return;
      status.textContent = '语音已连接，正在启动访谈。';
      send(session,'run-task',{workspace_id:session.workspace,app_id:session.appId,directive:'Start'},{
        client_info:{user_id:session.id,device:{uuid:session.id}},
        upstream:{mode:'duplex',type:'Audio',sample_rate:'16000'},
        downstream:{sample_rate:24000,audio_format:'pcm'}
      });
    };
    const offer = await peer.createOffer();
    await peer.setLocalDescription(offer);
    const result = await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/sdp','X-Trial-Code':code},
      body:offer.sdp,signal:session.abort.signal,credentials:'omit',redirect:'error'});
    if (call !== session) return;
    if (result.status === 403) return closeCall('试测口令未通过。');
    if (!result.ok) return closeCall('语音服务未就绪，状态码 ' + result.status);
    const {answer, workspace, appId} = await result.json();
    if (call !== session) return;
    session.workspace = workspace;
    session.appId = appId;
    await peer.setRemoteDescription({type:'answer',sdp:answer});
  } catch (error) {
    if (session === call) closeCall(error.name === 'NotAllowedError' ? '请在浏览器设置中允许麦克风。' : '连接失败，请检查网络和麦克风。');
  }
};
get('hear').onclick = playAudio;
get('disconnect').onclick = () => closeCall('已挂断，麦克风已关闭。');
window.addEventListener('pagehide', () => closeCall('已离开测评。'));
