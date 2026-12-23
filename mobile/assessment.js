import { classify, items, labels, resultsFor } from './assessment-core.js';

const storageKey = 'cvd-rehab-assessment-v1';
const $ = id => document.getElementById(id);
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let state = load();
let pending = [];
let listening;
let question;
let resultSpeech;

function load() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    if (stored && ['ready', 'paused', 'finished', 'running'].includes(stored.phase) &&
        stored.records && typeof stored.records === 'object' && !Array.isArray(stored.records)) {
      if (stored.phase === 'running') stored.phase = 'paused';
      return stored;
    }
  } catch {
    // The page can still run with in-memory results.
  }
  return { phase: 'ready', records: {} };
}
function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    $('notice').textContent = '这台设备无法保存进度。请保持页面打开。';
  }
}
function speak(text) {
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
    $('notice').textContent = '当前浏览器无法朗读，请查看屏幕上的问题或得分。';
    return;
  }
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'zh-CN';
  utterance.rate = 0.87;
  utterance.onerror = event => {
    if (!['canceled', 'interrupted'].includes(event.error)) $('notice').textContent = '朗读暂不可用，请查看屏幕。';
  };
  speechSynthesis.speak(utterance);
}
function stopListening() {
  if (!listening) return;
  const input = listening;
  listening = undefined;
  $('listen').textContent = '按一下说话';
  input.abort();
}
function currentItem() {
  return items.find(item => !Object.hasOwn(state.records, item.id));
}
function showQuestion() {
  const item = currentItem();
  const number = items.indexOf(item) + 1;
  if (!item) return finish();
  $('progress').textContent = '第 ' + number + ' / 21 题 · ' + item.dimension;
  $('progress-bar').value = number - 1;
  question = [
    item.question,
    item.followUp,
    item.id === 'M1' ? '医生是让您天天吃，还是安排在指定的日子吃？' : '您说的是平常的做法，还是有时才这样？'
  ][pending.length];
  $('question').textContent = question;
  $('question').focus();
  speak(question);
}
function render() {
  $('intro').hidden = !['ready', 'paused'].includes(state.phase);
  $('interview').hidden = state.phase !== 'running';
  $('results').hidden = state.phase !== 'finished';
  $('start').textContent = state.phase === 'paused' ? '继续测评' : '开始测评';
  if (state.phase === 'finished') renderResults();
}
function finish() {
  stopListening();
  pending = [];
  $('answer').value = '';
  state.phase = 'finished';
  save();
  render();
  $('results-title').focus();
  speak(resultSpeech);
}
function renderResults() {
  const report = resultsFor(state.records);
  const total = report.total === null ? '总分暂无法计算' : '总分 ' + report.total + ' 分';
  const missing = report.rows.filter(row => row.score === null).map(row => row.id);
  $('summary').textContent = total + '。有效计分 ' + report.valid + ' / 21 题。' +
    (missing.length ? '缺失题号：' + missing.join('、') + '。' : '');
  $('dimensions').replaceChildren(...report.dimensions.map(dimension => {
    const li = document.createElement('li');
    li.textContent = dimension.name + '：' + (dimension.score === null ?
      '暂无法计算（' + dimension.missing.join('、') + '）' : dimension.score + ' 分');
    return li;
  }));
  $('records').replaceChildren(...report.rows.map(row => {
    const tr = document.createElement('tr');
    for (const value of [row.id, row.dimension, labels[row.score] || '—', row.score ?? '—', row.status]) {
      const td = document.createElement('td');
      td.textContent = value;
      tr.append(td);
    }
    return tr;
  }));
  resultSpeech = '谢谢您的回答。' + total + '。有效计分' + report.valid + '题。' +
    report.dimensions.map(d => d.name + (d.score === null ? '暂无法计算。' : d.score + '分。')).join('') +
    (missing.length ? '有题目缺少可计分的记录。' : '');
}
function recordAndAdvance(score, status) {
  state.records[currentItem().id] = { score, status };
  pending = [];
  save();
  showQuestion();
}
$('start').onclick = () => {
  state.phase = 'running';
  save();
  render();
  showQuestion();
};
$('repeat').onclick = () => {
  stopListening();
  speak(question);
};
$('pause').onclick = () => {
  stopListening();
  window.speechSynthesis?.cancel();
  pending = [];
  $('answer').value = '';
  state.phase = 'paused';
  save();
  render();
  $('start').focus();
};
$('finish').onclick = finish;
$('skip').onclick = () => {
  stopListening();
  $('answer').value = '';
  $('notice').textContent = '';
  recordAndAdvance(null, '未作答');
};
$('read-result').onclick = () => speak(resultSpeech);
$('restart').onclick = () => {
  if (!window.confirm('清除本次评分记录并重新开始？')) return;
  window.speechSynthesis?.cancel();
  state = { phase: 'ready', records: {} };
  $('notice').textContent = '';
  save();
  render();
  $('start').focus();
};
$('answer-form').onsubmit = event => {
  event.preventDefault();
  stopListening();
  const answer = $('answer').value.trim();
  if (!answer) return;
  $('answer').value = '';
  $('notice').textContent = '';
  if (/^(跳过|不想(说|答)|这题不(说|答))[。！]?$/.test(answer)) {
    recordAndAdvance(null, '未作答');
    return;
  }
  pending.push(answer);
  const score = classify(currentItem(), pending);
  if (score !== null) recordAndAdvance(score, '已判档');
  else if (pending.length === 3) recordAndAdvance(null, '待核对');
  else showQuestion();
};

if (!SpeechRecognition) {
  $('listen').disabled = true;
  $('listen').textContent = '此浏览器不支持语音输入';
} else {
  $('listen').onclick = () => {
    if (listening) {
      listening.stop();
      return;
    }
    window.speechSynthesis?.cancel();
    const input = new SpeechRecognition();
    listening = input;
    input.lang = 'zh-CN';
    input.onstart = () => {
      if (listening !== input) return;
      $('listen').textContent = '结束说话';
      $('notice').textContent = '正在听。请用平常说话的方式回答。';
    };
    input.onresult = event => {
      if (listening !== input) return;
      $('answer').value = event.results[0][0].transcript.slice(0, 500);
      $('notice').textContent = '请核对听到的话，再点确认回答。';
    };
    input.onerror = event => {
      if (listening !== input || event.error === 'aborted') return;
      $('notice').textContent = ['not-allowed', 'service-not-allowed'].includes(event.error)
        ? '语音输入未获允许。您可以检查麦克风权限，或直接打字。'
        : '这次没有识别到回答。您可以再试一次，或直接打字。';
    };
    input.onend = () => {
      if (listening !== input) return;
      listening = undefined;
      $('listen').textContent = '按一下说话';
      if (!$('answer').value && $('notice').textContent.startsWith('正在听')) {
        $('notice').textContent = '没有识别到内容，可以再试一次。';
      }
    };
    try {
      input.start();
    } catch {
      listening = undefined;
      $('listen').textContent = '按一下说话';
      $('notice').textContent = '暂时无法使用语音输入，请直接打字。';
    }
  };
}

window.addEventListener('pagehide', () => {
  stopListening();
  window.speechSynthesis?.cancel();
});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(console.warn);
render();
