const entries = [
  ['M1', '用药管理', '医生安排您怎么吃药？', '按医生交代的时间和药量，您平常吃得怎么样？'],
  ['M2', '用药管理', '您知道吃的药是管什么的吗？', '吃药时要留心什么？比如可能有哪些不舒服的反应。'],
  ['M3', '用药管理', '身体情况有变化时，您的药换不换、药量变不变，平常是谁决定的？', '您自己会不会换药或增减药量？'],
  ['M4', '用药管理', '您觉得按医生交代吃药，对治疗您的心脏病有什么用？', '您平常清楚为什么要按医生交代吃药吗？'],
  ['E1', '运动管理', '您平常怎么了解在家该怎样做心脏康复运动？', '您会隔一阵就去了解，还是想起来才去了解？'],
  ['E2', '运动管理', '您平常一坐大概会坐多久？', '平常您会坐上三十到六十分钟都不起身吗？'],
  ['E3', '运动管理', '医生交代的在家运动，您平常是怎么做的？', '医生给您的运动安排里，平常有哪些地方容易做不到？'],
  ['E4', '运动管理', '在家运动时，您怎么留意自己的身体情况？', '运动中留意到情况时，您平常会主动告诉谁？'],
  ['N1', '营养管理', '您平常一天会吃些什么新鲜蔬菜？', '新鲜水果平常多久吃一次？'],
  ['N2', '营养管理', '鱼、瘦肉、豆腐这类食物，您平常多久吃一次？', '您平常一天里，这类食物都能吃到一点吗？'],
  ['N3', '营养管理', '您平常的主食里，有哪些是粗粮？', '这样的粗粮主食，您平常多久吃一次？'],
  ['N4', '营养管理', '您知道自己一整天大概吃多少盐吗？', '一天吃下去的盐，您能估计大概是多少克吗？'],
  ['N5', '营养管理', '您平常怎么少喝带糖的饮料？', '少喝这件事，您平常坚持得怎么样？'],
  ['P1', '心理管理', '您是怎么理解自己这个病的？', '您对慢慢把病管好有多大把握？'],
  ['P2', '心理管理', '心情不好时，您会做些什么让自己好受一点？', '碰到这种时候，您还有什么别的办法？'],
  ['P3', '心理管理', '遇到让您着急的事，您一般怎么让自己平静下来？', '平静下来后，您通常会怎么处理这件事？'],
  ['P4', '心理管理', '有压力时，您会做些什么让自己放松？', '这些放松的办法，您平常多久会做一次？'],
  ['R1', '危险因素管理', '平常您会做些什么来管好血压、血脂或血糖这些指标？', '您说的这些办法，平常坚持得怎么样？'],
  ['R2', '危险因素管理', '您平常自己抽烟吗？', '旁边有人抽烟时，您平常怎么做？'],
  ['R3', '危险因素管理', '您平常怎么管理自己的体重？', '您平常怎么管理自己的腰围？'],
  ['R4', '危险因素管理', '您平常晚上大约什么时候睡？', '您平常睡得够吗？']
];
export const items = entries.map(([id, dimension, question, followUp]) => ({ id, dimension, question, followUp }));
export const labels = ['', '非常不符合', '不符合', '不确定', '符合', '非常符合'];

// Automatic scores require explicit evidence about the whole item. These patterns are
// intentionally narrow. Everyday answers outside the rules remain available for review.
const fullEvidence = {
  M1: '(按时按量|按医生(说|交代)的时间和(用)?量|照医生(说|交代)的时间和(用)?量)(吃|吃药|服药)',
  M2: '清楚(这些药|我吃的药|药)的(作用|用途)、?(副作用|不良反应)(和|以及)注意事项',
  M3: '找医生决定(换药|是否换药)(和|以及)(调药量|是否改药量)',
  M4: '了解按医嘱吃药对治疗(心脏病|心脏疾病)的重要性',
  E1: '定期(了解|学习)(居家|在家)(心脏|心脏康复)?(康复)?运动',
  E2: '会起身活动避免连续坐三十到六十分钟',
  E3: '按医生(交代|安排)的种类、?强度、?频率和(时长|时间)运动',
  E4: '会留意身体(反应|情况)(并|也会)主动(告知|反馈)',
  N1: '吃(新鲜蔬菜和水果|新鲜蔬菜和新鲜水果)',
  N2: '吃(一点|一些)?(优质蛋白|鱼或瘦肉或豆制品|鱼|瘦肉|豆腐|豆制品)',
  N3: '吃(一点|一些)?粗粮主食',
  N4: '吃(进去的)?盐(少于|不到|低于)(六|6)克',
  N5: '坚持少喝(含糖|带糖|有糖)(的)?饮料',
  P1: '清楚自己(的)?病情(并且|也)有信心(管好|战胜)(这个病|疾病)',
  P2: '用(好几种|几种|多种)办法(调节心情|让自己好受一点)',
  P3: '能让自己(平静|冷静)下来再(处理事情|想办法解决)',
  P4: '做压力管理和放松训练',
  R1: '管理(自己的)?(血压|血脂|血糖)(这些指标)?',
  R2: '不抽烟(也|并且)会(避开|远离)(有人抽烟的地方|二手烟|吸烟环境)',
  R3: '把腰围和体重(都)?控制在合理范围',
  R4: '不熬夜(也|而且)(能)?睡得够'
};
const directLow = {
  M1: '(漏服|漏掉|漏吃|忘了吃药|忘记吃药|忘了吃|忘吃药)',
  E4: '(运动时不留意身体情况|运动时不监测身体情况)',
  R2: '(抽烟|抽烟而且也不避开二手烟)',
  R4: '(熬夜|熬夜而且睡不够)'
};
const exceptions = /偶尔|基本|大多|有时|很少|漏服|漏吃|例外|但是|不过/;
const noSituation = /没遇到|从没遇到|没有这种情况|没开过药|没安排运动|隔天服|隔日服|隔天吃|隔日吃/;

export function classify(item, answers) {
  if (answers.length === 0) return null;
  const latest = answers.at(-1);
  const current = latest.replace(/[。！!，,；;\s]/g, '');
  if (answers.some(answer => noSituation.test(answer))) return null;
  // Conflicting descriptions of frequency need human review.
  const earlier = answers.slice(0, -1).join('。');
  if (/(会漏|经常漏|有时漏|忘了吃|做不到|没按|常熬夜|经常抽烟)/.test(earlier) &&
      /^(我)?(每天|每次|一贯|一直)(都|会|能)?/.test(current) &&
      !/^(我)?(每天|每次|一贯|一直)(都|会|能)?(漏|忘|熬夜|抽烟)/.test(current)) return null;
  if (/^(我)?(听懂了|明白问的是什么|知道问的是啥)(但|就是|但我)?(还是)?(说不准|无法判断)(自己)?(平时|整体)?(能不能做到|做得到做不到|做没做到|做得怎么样)?$/.test(current)) return 3;
  if (item.id === 'M1' && !answers.some(answer => /(医生|医嘱).{0,5}(每天|天天)|每天.{0,5}(医嘱|医生交代)/.test(answer))) return null;
  const evidence = fullEvidence[item.id];
  if (!evidence) return null;
  if (new RegExp('^(我)?(平常|平时)?(每天|天天|每次|一贯|一直)(都|会|能)?' + evidence + '$').test(current) &&
      !exceptions.test(answers.join('。'))) return 5;
  if (new RegExp('^(我)?(平常|平时)?(大多|大部分时候|多数时候|通常|一般|基本|基本上)(都|会|能)?' + evidence + '$').test(current)) return 4;
  if (new RegExp('^(我)?(从不|从来不|从没|一次也没|一直不能)' + evidence + '$').test(current)) return 1;
  if (new RegExp('^(我)?(平常|平时)?(很少|经常不能|通常不能|大多不能)' + evidence + '$').test(current)) return 2;
  if (item.id === 'M1' && /但(是)?(我)?(经常|常常)(漏服|漏掉|漏吃|忘了吃药|忘记吃药|忘了吃|忘吃药)$/.test(current)) return 2;
  const low = directLow[item.id];
  if (low && new RegExp('^(我)?(平常|平时)?(经常|常常|大多时候|总是)' + low + '$').test(current)) return 2;
  if (low && new RegExp('^(我)?(每天|一直|每次)(都)?' + low + '$').test(current)) return 1;
  return null;
}

export function resultsFor(records) {
  const rows = items.map(item => {
    const record = Object.hasOwn(records, item.id) ? records[item.id] : null;
    if (record && Number.isInteger(record.score) && record.score >= 1 && record.score <= 5) {
      return { ...item, score: record.score, status: '已判档' };
    }
    const status = ['未作答', '待核对'].includes(record?.status) ? record.status : '未开始';
    return { ...item, score: null, status };
  });
  const dimensions = [...new Set(items.map(item => item.dimension))].map(name => {
    const matching = rows.filter(row => row.dimension === name);
    const missing = matching.filter(row => row.score === null).map(row => row.id);
    return { name, missing, score: missing.length ? null : matching.reduce((sum, row) => sum + row.score, 0) };
  });
  const valid = rows.filter(row => row.score !== null).length;
  return { rows, dimensions, valid, total: valid === items.length ? rows.reduce((sum, row) => sum + row.score, 0) : null };
}
