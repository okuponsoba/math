const legacyUnits = [
  {
    grade: "中学1年：正負の数",
    items: [
      {
        id: "sign-reflex",
        title: "正負の瞬発ドリル",
        description: "足し算・引き算・かけ算・割り算の符号を素早く分ける",
        makeQuestion: makeSignReflexQuestion
      },
      {
        id: "signed",
        title: "正負の基本計算",
        description: "マイナスを含む足し算・引き算・かけ算",
        makeQuestion: makeSignedQuestion
      },
      {
        id: "power",
        title: "簡単な累乗",
        description: "2乗と3乗の基本計算",
        makeQuestion: makePowerQuestion
      },
      {
        id: "algebra-expression",
        title: "文字式",
        description: "同類項をまとめる・かっこを外す基本練習",
        makeQuestion: makeAlgebraExpressionQuestion
      },
      {
        id: "mixed",
        title: "四則混合",
        description: "項の数・括弧・累乗を選んで、計算の順番を練習",
        makeQuestion: makeMixedQuestion
      }
    ]
  },
  {
    grade: "中学2年：連立方程式",
    items: [
      {
        id: "linear-system-align",
        title: "連立方程式：加減法の一手",
        description: "整数・分数・小数の式変形を確認する",
        makeQuestion: makeLinearSystemQuestion
      }
    ]
  },
  {
    grade: "中学3年：平方根",
    items: [
      {
        id: "radical",
        title: "根号の計算",
        description: "√の簡単化・足し引き・かけ算",
        makeQuestion: makeRadicalQuestion
      }
    ]
  }
];

const units = buildCurriculum(legacyUnits);
window.MathGrade2Quality?.enhanceCurriculum(units);
window.MathAngleGeometry?.enhanceCurriculum(units);
const state = {
  selectedTopicIndex: 0,
  answerMode: "choice",
  numericInput: "",
  numericFraction:false,
  numericNumerator:"",
  numericDenominator:"",
  numericActive:"single",
  selectedUnit: null,
  selectedGradeIndex: 0,
  selectedRadicalTypes: ["transform", "rationalize", "arithmetic"],
  selectedLinearTypes: ["integer"],
  selectedMixedLevel: 1,
  selectedAlgebraLevel: 1,
  mixedOptions: {
    parentheses: false,
    powers: false
  },
  questionCount: 10,
  questions: [],
  index: 0,
  correct: 0,
  history: [],
  locked: false,
  missedCurrent: false,
  firstWrongChoice: null,
  quizMode: "practice"
};

const homeView = document.querySelector("#homeView");
const unitView = document.querySelector("#unitView");
const linearSetupView = document.querySelector("#linearSetupView");
const mixedSetupView = document.querySelector("#mixedSetupView");
const algebraSetupView = document.querySelector("#algebraSetupView");
const radicalSetupView = document.querySelector("#radicalSetupView");
const readyView = document.querySelector("#readyView");
const quizView = document.querySelector("#quizView");
const resultView = document.querySelector("#resultView");
const gradeBoard = document.querySelector("#gradeBoard");
const unitBoard = document.querySelector("#unitBoard");
const gradeTitle = document.querySelector("#gradeTitle");
const unitLabel = document.querySelector("#unitLabel");
const quizTitle = document.querySelector("#quizTitle");
const roundBadge = document.querySelector("#roundBadge");
const progressFill = document.querySelector("#progressFill");
const questionText = document.querySelector("#questionText");
const choiceList = document.querySelector("#choiceList");
const feedback = document.querySelector("#feedback");
const nextButton = document.querySelector("#nextButton");
const answerStamp = document.querySelector("#answerStamp");
const resultTitle = document.querySelector("#resultTitle");
const resultMessage = document.querySelector("#resultMessage");
const correctValue = document.querySelector("#correctValue");
const rateValue = document.querySelector("#rateValue");
const scoreValue = document.querySelector("#scoreValue");
const historyList = document.querySelector("#historyList");
const testScoreList = document.querySelector("#testScoreList");
const retryButton = document.querySelector("#retryButton");
const homeButton = document.querySelector("#homeButton");
const backHomeButton = document.querySelector("#backHomeButton");
const backGradeButton = document.querySelector("#backGradeButton");
const readyBackButton = document.querySelector("#readyBackButton");
const readyStartButton = document.querySelector("#readyStartButton");
const readyHomeButton = document.querySelector("#readyHomeButton");
const readyText = document.querySelector("#readyText");
const readyUnitValue = document.querySelector("#readyUnitValue");
const readyCountValue = document.querySelector("#readyCountValue");
const setupBackButton = document.querySelector("#setupBackButton");
const linearSetupBackButton = document.querySelector("#linearSetupBackButton");
const mixedSetupBackButton = document.querySelector("#mixedSetupBackButton");
const algebraSetupBackButton = document.querySelector("#algebraSetupBackButton");
const startLinearButton = document.querySelector("#startLinearButton");
const startMixedButton = document.querySelector("#startMixedButton");
const startAlgebraButton = document.querySelector("#startAlgebraButton");
const startRadicalButton = document.querySelector("#startRadicalButton");
const setupNote = document.querySelector("#setupNote");
const linearSetupNote = document.querySelector("#linearSetupNote");
const mixedSetupNote = document.querySelector("#mixedSetupNote");
const algebraSetupNote = document.querySelector("#algebraSetupNote");
const linearTypeInputs = [...document.querySelectorAll('input[name="linearType"]')];
const mixedLevelInputs = [...document.querySelectorAll('input[name="mixedLevel"]')];
const algebraLevelInputs = [...document.querySelectorAll('input[name="algebraLevel"]')];
const mixedOptionInputs = [...document.querySelectorAll('input[name="mixedOption"]')];
const radicalTypeInputs = [...document.querySelectorAll('input[name="radicalType"]')];
const questionCountInputs = [...document.querySelectorAll('input[name="questionCount"]')];
const linearQuestionCountInputs = [...document.querySelectorAll('input[name="linearQuestionCount"]')];
const mixedQuestionCountInputs = [...document.querySelectorAll('input[name="mixedQuestionCount"]')];
const algebraQuestionCountInputs = [...document.querySelectorAll('input[name="algebraQuestionCount"]')];
const setupQuestionCountInputs = [...document.querySelectorAll('input[name="setupQuestionCount"]')];
const quizModeInputs = [...document.querySelectorAll('input[name="quizMode"]')];
const answerModeInputs = [...document.querySelectorAll('input[name="answerMode"]')];
const readyAnswerModeValue = document.querySelector("#readyAnswerModeValue");
const questionInstruction = document.querySelector("#questionInstruction");
const TEST_SCORE_KEY = "mathAppTestScores";
const BASIC_HISTORY_KEY = "mathAppBasicHistory";
function saveBasicHistory(record) {
  try{const v=JSON.parse(localStorage.getItem(BASIC_HISTORY_KEY)||"[]");v.unshift(record);localStorage.setItem(BASIC_HISTORY_KEY,JSON.stringify(v.slice(0,200)));}catch(_){}
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomChoice(items) {
  return items[randomInt(0, items.length - 1)];
}

function randomNonZeroInt(min, max) {
  let value = 0;
  while (value === 0) value = randomInt(min, max);
  return value;
}

function loadTestScores() {
  try {
    return JSON.parse(localStorage.getItem(TEST_SCORE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveTestScore(record) {
  try {
    const scores = loadTestScores();
    scores.unshift(record);
    localStorage.setItem(TEST_SCORE_KEY, JSON.stringify(scores.slice(0, 20)));
  } catch {
    // 保存できない環境でもテスト自体は止めない。
  }
}

function renderTestScores() {
  if (!testScoreList) return;
  const scores = loadTestScores();
  testScoreList.innerHTML = scores.length
    ? scores.map(score => `<li>${escapeHtml(score.date)}　${escapeHtml(score.unit)}　${score.correct}/${score.total}問　${score.rate}%</li>`).join("")
    : "<li>まだテスト記録はありません。</li>";
}

function maybeNegative(value, chance = 0.5) {
  return Math.random() < chance ? -value : value;
}

function hasRepeatedDigit(value) {
  const digits = String(Math.abs(value));
  return digits.length > 1 && new Set(digits).size === 1;
}

function makeDivisionPair() {
  const divisors = [3, 4, 5, 6, 7, 8, 9, 11, 12];
  const quotients = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  let divisor = randomChoice(divisors);
  let quotient = randomChoice(quotients);
  let dividend = divisor * quotient;
  let guard = 0;
  while (
    guard < 80 &&
    (
      hasRepeatedDigit(dividend) ||
      dividend > 96 ||
      dividend % 10 === 0 ||
      String(Math.abs(dividend)).endsWith(String(Math.abs(divisor))) ||
      Math.abs(dividend - divisor) < 12 ||
      divisor === quotient
    )
  ) {
    divisor = randomChoice(divisors);
    quotient = randomChoice(quotients);
    dividend = divisor * quotient;
    guard += 1;
  }
  return { dividend, divisor, quotient };
}

function makeSubtractionPair() {
  let left = randomInt(14, 96);
  let right = randomInt(3, 18);
  let guard = 0;
  while (
    guard < 80 &&
    (
      hasRepeatedDigit(left) ||
      String(left).endsWith(String(right)) ||
      Math.abs(left - right) < 12 ||
      left % right !== 0
    )
  ) {
    left = randomInt(14, 96);
    right = randomInt(3, 18);
    guard += 1;
  }
  return { left, right };
}

function signedNumber(n) {
  return n < 0 ? `(${n})` : `${n}`;
}

function signedNumberWithPlus(n) {
  if (n > 0) return `(+${n})`;
  if (n < 0) return `(${n})`;
  return "0";
}

function toSuperscript(n) {
  const map = { 2: "²", 3: "³" };
  return map[n] || String(n);
}

function makeSignedQuestion() {
  const ops = ["+", "-", "×"];
  const op = ops[randomInt(0, ops.length - 1)];
  const range = op === "×" ? 12 : 24;
  const a = randomNonZeroInt(-range, range);
  let b = randomNonZeroInt(-range, range);
  if (op === "×") {
    b = randomNonZeroInt(-12, 12);
  }
  const showPlusSigns = Math.random() < 0.45;
  const leftText = showPlusSigns ? signedNumberWithPlus(a) : signedNumber(a);
  const rightText = showPlusSigns ? signedNumberWithPlus(b) : signedNumber(b);

  let answer = a + b;
  if (op === "-") answer = a - b;
  if (op === "×") answer = a * b;

  return {
    text: `${leftText} ${op} ${rightText}`,
    answer,
    hint: "符号に注目。マイナスが続く時は、かっこを外した後の符号を確認します。"
  };
}

function makeIntegerChoices(answer, distractors = []) {
  const choices = new Set([answer]);
  distractors.forEach(value => {
    if (Number.isFinite(value) && value !== answer) choices.add(value);
  });

  const spread = Math.max(5, Math.abs(answer));
  while (choices.size < 4) {
    const offset = randomInt(-spread, spread);
    const candidate = answer + offset || answer + randomInt(1, 6);
    if (candidate !== answer) choices.add(candidate);
  }
  return [...choices].sort(() => Math.random() - 0.5);
}

function makeTextChoices(answerText, distractors = []) {
  const choices = new Set([answerText]);
  distractors.forEach(value => {
    if (value && value !== answerText) choices.add(value);
  });
  const fallbackChoices = [
    "①を2倍、②を3倍",
    "①を3倍、②を2倍",
    "①を4倍、②を3倍",
    "①はそのまま、②を2倍",
    "①を2倍、②はそのまま"
  ];
  for (const choice of fallbackChoices) {
    if (choices.size >= 4) break;
    if (choice !== answerText) choices.add(choice);
  }
  return [...choices].slice(0, 4).sort(() => Math.random() - 0.5);
}

function makeRuleConfusionChoices(correctAnswer, confusedAnswer) {
  return makeIntegerChoices(correctAnswer, [
    -correctAnswer,
    confusedAnswer,
    -confusedAnswer
  ]);
}

function coefficientText(value) {
  if (value === 1) return "";
  if (value === -1) return "-";
  return String(value);
}

function linearExpressionText(xCoeff, constant = 0) {
  if (xCoeff === 0) return String(constant);
  const xPart = `${coefficientText(xCoeff)}x`;
  if (constant === 0) return xPart;
  return constant > 0 ? `${xPart} + ${constant}` : `${xPart} - ${Math.abs(constant)}`;
}

function signedLinearTermText(xCoeff, isFirst = false) {
  if (xCoeff === 0) return "";
  const absText = `${coefficientText(Math.abs(xCoeff))}x`;
  if (isFirst) return xCoeff < 0 ? `-${absText}` : absText;
  return xCoeff < 0 ? ` - ${absText}` : ` + ${absText}`;
}

function signedNumberTermText(value, isFirst = false) {
  if (value === 0) return "";
  if (isFirst) return String(value);
  return value < 0 ? ` - ${Math.abs(value)}` : ` + ${value}`;
}

function expressionFromParts(parts) {
  let text = "";
  parts.forEach(part => {
    const chunk = part.type === "x"
      ? signedLinearTermText(part.value, text === "")
      : signedNumberTermText(part.value, text === "");
    text += chunk;
  });
  return text || "0";
}

function parenthesizedLinear(xCoeff, constant) {
  return `(${linearExpressionText(xCoeff, constant)})`;
}

function makeAlgebraChoices(answerText, candidates) {
  const choices = new Set([answerText]);
  candidates.forEach(candidate => {
    if (candidate && candidate !== answerText) choices.add(candidate);
  });
  while (choices.size < 4) {
    const xCoeff = randomNonZeroInt(-10, 10);
    const constant = randomInt(-14, 14);
    const candidate = linearExpressionText(xCoeff, constant);
    if (candidate !== answerText) choices.add(candidate);
  }
  return [...choices].slice(0, 4).sort(() => Math.random() - 0.5);
}

function makeAlgebraMonomialChoices(answerCoeff, candidates = []) {
  const answerText = linearExpressionText(answerCoeff, 0);
  const choices = new Set([answerText]);
  candidates.forEach(value => {
    if (Number.isFinite(value) && value !== 0 && value !== answerCoeff) {
      choices.add(linearExpressionText(value, 0));
    }
  });
  while (choices.size < 4) {
    const offset = randomNonZeroInt(-8, 8);
    const candidate = answerCoeff + offset;
    if (candidate !== 0 && candidate !== answerCoeff) {
      choices.add(linearExpressionText(candidate, 0));
    }
  }
  return [...choices].slice(0, 4).sort(() => Math.random() - 0.5);
}

function makeAlgebraLevel1Question() {
  const type = randomChoice(["add", "subtract", "multiply"]);
  const targetNegative = Math.random() < 0.5;
  let a = randomNonZeroInt(-9, 9);
  let b = randomNonZeroInt(-9, 9);
  let answer = type === "subtract" ? a - b : a + b;
  let guard = 0;
  while (
    guard < 80 &&
    (answer === 0 || (targetNegative ? answer > 0 : answer < 0) || Math.abs(answer) > 12)
  ) {
    a = randomNonZeroInt(-9, 9);
    b = randomNonZeroInt(-9, 9);
    answer = type === "subtract" ? a - b : a + b;
    guard += 1;
  }

  if (type === "multiply") {
    const xCoeff = randomNonZeroInt(-9, 9);
    const multiplier = randomChoice([-5, -4, -3, -2, 2, 3, 4, 5]);
    const answerCoeff = xCoeff * multiplier;
    const answerText = linearExpressionText(answerCoeff, 0);
    const leftFirst = Math.random() < 0.5;
    const text = leftFirst
      ? `次の式を簡単にせよ：${linearExpressionText(xCoeff, 0)} × ${multiplier}`
      : `次の式を簡単にせよ：${multiplier} × ${linearExpressionText(xCoeff, 0)}`;
    return {
      text,
      answerText,
      choices: makeAlgebraMonomialChoices(answerCoeff, [
        -answerCoeff,
        xCoeff + multiplier,
        xCoeff - multiplier
      ]),
      hint: `文字式のかけ算です。係数 ${xCoeff} と ${multiplier} をかけて、文字 x をつけます。`
    };
  }

  const text = type === "subtract"
    ? `次の式を簡単にせよ：${linearExpressionText(a, 0)} - ${parenthesizedLinear(b, 0)}`
    : `次の式を簡単にせよ：${expressionFromParts([{ type: "x", value: a }, { type: "x", value: b }])}`;
  const answerText = linearExpressionText(answer, 0);
  const wrongProduct = a * b;
  const wrongSubtract = a - b;
  return {
    text,
    answerText,
    choices: makeAlgebraMonomialChoices(answer, [
      -answer,
      wrongProduct,
      wrongSubtract
    ]),
    hint: type === "subtract"
      ? `文字式の引き算です。ひく項の符号を反対にしてから、係数をまとめます。`
      : `項は2個です。同じ文字の項なので、係数だけを足します。${a} と ${b} の和を考えます。`
  };
}

function makeAlgebraLevel2Question() {
  const termCount = randomInt(4, 5);
  const parts = [];
  let xSum = 0;
  let nSum = 0;
  for (let i = 0; i < termCount; i += 1) {
    const useX = i < 2 || Math.random() < 0.5;
    const value = useX ? randomNonZeroInt(-9, 9) : randomNonZeroInt(-12, 12);
    parts.push({ type: useX ? "x" : "n", value });
    if (useX) xSum += value;
    else nSum += value;
  }
  if (xSum === 0) {
    parts[0].value += parts[0].value > 0 ? 1 : -1;
    xSum += parts[0].value > 0 ? 1 : -1;
  }
  const answerText = linearExpressionText(xSum, nSum);
  return {
    text: `次の式を簡単にせよ：${expressionFromParts(parts)}`,
    answerText,
    choices: makeAlgebraChoices(answerText, [
      linearExpressionText(xSum, -nSum),
      linearExpressionText(-xSum, nSum),
      linearExpressionText(xSum + nSum, 0)
    ]),
    hint: `文字の項と数だけの項を分けてまとめます。xの係数の和は ${xSum}、数だけの項の和は ${nSum} です。`
  };
}

function makeAlgebraLevel3Question() {
  const type = randomInt(1, 2);
  const a = randomNonZeroInt(-8, 8);
  const b = randomInt(-12, 12);
  const c = randomNonZeroInt(-8, 8);
  const d = randomInt(-12, 12);

  if (type === 1) {
    const multiplier = randomChoice([-4, -3, -2, 2, 3, 4, 5]);
    const answerCoeff = multiplier * a;
    const answerConstant = multiplier * b;
    const answerText = linearExpressionText(answerCoeff, answerConstant);
    const text = `次の式を簡単にせよ：${multiplier}${parenthesizedLinear(a, b)}`;
    return {
      text,
      answerText,
      choices: makeAlgebraChoices(answerText, [
        linearExpressionText(multiplier * a, b),
        linearExpressionText(a, multiplier * b),
        linearExpressionText(multiplier + a, multiplier + b)
      ]),
      hint: `かっこの前の ${multiplier} を、xの項にも数の項にも両方かけます。`
    };
  }

  const leftMultiplier = randomChoice([-3, -2, 2, 3, 4]);
  const rightMultiplier = randomChoice([-4, -3, -2, 2, 3]);
  const answerCoeff = leftMultiplier * a + rightMultiplier * c;
  const answerConstant = leftMultiplier * b + rightMultiplier * d;
  const answerText = linearExpressionText(answerCoeff, answerConstant);
  const text = `次の式を簡単にせよ：${leftMultiplier}${parenthesizedLinear(a, b)} ${rightMultiplier < 0 ? "-" : "+"} ${Math.abs(rightMultiplier)}${parenthesizedLinear(c, d)}`;
  return {
    text,
    answerText,
    choices: makeAlgebraChoices(answerText, [
      linearExpressionText(leftMultiplier * a + rightMultiplier * c, b + d),
      linearExpressionText(leftMultiplier * a - rightMultiplier * c, leftMultiplier * b - rightMultiplier * d),
      linearExpressionText(a + c, leftMultiplier * b + rightMultiplier * d)
    ]),
    hint: `まずそれぞれのかっこを外します。そのあと、xの項どうし、数だけの項どうしをまとめます。`
  };
}

function makeAlgebraExpressionQuestion() {
  if (state.selectedAlgebraLevel === 1) return makeAlgebraLevel1Question();
  if (state.selectedAlgebraLevel === 2) return makeAlgebraLevel2Question();
  return makeAlgebraLevel3Question();
}

function makeSignReflexQuestion() {
  const a = randomInt(3, 14);
  let b = randomInt(3, 14);
  while (b === a) b = randomInt(3, 14);
  const patterns = [
    "negative-add",
    "negative-add",
    "negative-multiply",
    "negative-multiply",
    "negative-subtract",
    "negative-divide",
    "opposite-subtract",
    "opposite-divide",
    "opposite-add",
    "opposite-multiply"
  ];
  const pattern = patterns[randomInt(0, patterns.length - 1)];

  if (pattern === "same-negative-add") {
    const answer = -a + -a;
    const confusedAnswer = -a * -a;
    return {
      text: `(-${a}) + (-${a})`,
      answer,
      choices: makeRuleConfusionChoices(answer, confusedAnswer),
      hint: `これは足し算です。マイナス方向に${a}進んで、さらにマイナス方向に${a}進むので ${answer} です。マイナス同士でプラスは、かけ算のルールです。`
    };
  }

  if (pattern === "same-negative-multiply") {
    const answer = -a * -a;
    const confusedAnswer = -a + -a;
    return {
      text: `(-${a}) × (-${a})`,
      answer,
      choices: makeRuleConfusionChoices(answer, confusedAnswer),
      hint: `これはかけ算です。マイナスとマイナスのかけ算なので、答えはプラスになります。`
    };
  }

  if (pattern === "negative-add") {
    const answer = -a + -b;
    const confusedAnswer = -a * -b;
    return {
      text: `(-${a}) + (-${b})`,
      answer,
      choices: makeRuleConfusionChoices(answer, confusedAnswer),
      hint: `これは足し算です。マイナスどうしを足すと、答えはもっとマイナスになります。`
    };
  }

  if (pattern === "negative-multiply") {
    const answer = -a * -b;
    const confusedAnswer = -a + -b;
    return {
      text: `(-${a}) × (-${b})`,
      answer,
      choices: makeRuleConfusionChoices(answer, confusedAnswer),
      hint: `これはかけ算です。マイナスとマイナスをかけるので、答えはプラスになります。`
    };
  }

  if (pattern === "negative-subtract") {
    const { left, right } = makeSubtractionPair();
    const answer = -left - -right;
    const confusedAnswer = (-left) / (-right);
    return {
      text: `(-${left}) - (-${right})`,
      answer,
      choices: makeRuleConfusionChoices(answer, confusedAnswer),
      hint: `これは引き算です。マイナスを引くので、反対のプラスに直して考えます。割り算の符号ルールとは分けます。`
    };
  }

  if (pattern === "negative-divide") {
    const { dividend, divisor } = makeDivisionPair();
    const answer = (-dividend) / (-divisor);
    const confusedAnswer = -dividend - -divisor;
    return {
      text: `(-${dividend}) ÷ (-${divisor})`,
      answer,
      choices: makeRuleConfusionChoices(answer, confusedAnswer),
      hint: `これは割り算です。マイナスとマイナスの割り算なので、答えはプラスになります。`
    };
  }

  if (pattern === "opposite-subtract") {
    const { left, right } = makeSubtractionPair();
    const answer = left - -right;
    const confusedAnswer = left / -right;
    return {
      text: `(+${left}) - (-${right})`,
      answer,
      choices: makeRuleConfusionChoices(answer, confusedAnswer),
      hint: `これは引き算です。マイナスを引くので、+${left} + ${right} に直して考えます。`
    };
  }

  if (pattern === "opposite-divide") {
    const { dividend, divisor } = makeDivisionPair();
    const answer = dividend / -divisor;
    const confusedAnswer = dividend - -divisor;
    return {
      text: `(+${dividend}) ÷ (-${divisor})`,
      answer,
      choices: makeRuleConfusionChoices(answer, confusedAnswer),
      hint: `これは割り算です。プラスとマイナスの割り算なので、答えはマイナスになります。`
    };
  }

  if (pattern === "opposite-add") {
    let oppositeB = b;
    if (oppositeB === a) oppositeB = a === 9 ? 8 : a + 1;
    const answer = a + -oppositeB;
    const confusedAnswer = a * -oppositeB;
    return {
      text: `(+${a}) + (-${oppositeB})`,
      answer,
      choices: makeRuleConfusionChoices(answer, confusedAnswer),
      hint: `これは足し算です。プラス方向とマイナス方向のどちらが大きいかを比べます。`
    };
  }

  let multiplyB = b;
  if (multiplyB === a) multiplyB = a === 9 ? 8 : a + 1;
  const multiplyAnswer = a * -multiplyB;
  const confusedAnswer = a + -multiplyB;
  return {
    text: `(+${a}) × (-${multiplyB})`,
    answer: multiplyAnswer,
    choices: makeRuleConfusionChoices(multiplyAnswer, confusedAnswer),
    hint: `これはかけ算です。プラスとマイナスをかけるので、答えはマイナスになります。`
  };
}

function makePowerQuestion() {
  const absoluteBase = randomInt(2, 9);
  const isNegativeBase = Math.random() < 0.8;
  const base = isNegativeBase ? -absoluteBase : absoluteBase;
  const exponent = randomInt(2, 3);
  const negativePatterns = [1, 2, 3, 4, 4, 4];
  const pattern = base < 0
    ? negativePatterns[randomInt(0, negativePatterns.length - 1)]
    : randomInt(1, 3);

  if (base > 0 && pattern === 2) {
    return {
      text: `(+${absoluteBase})${toSuperscript(exponent)}`,
      answer: Math.pow(absoluteBase, exponent),
      hint: `+${absoluteBase} 全体を${exponent}回かけます。プラスの数なので答えもプラスです。`
    };
  }

  if (base > 0 && pattern === 3) {
    return {
      text: `(+${absoluteBase}${toSuperscript(exponent)})`,
      answer: Math.pow(absoluteBase, exponent),
      hint: `かっこの中は +${absoluteBase}${toSuperscript(exponent)} です。累乗は${absoluteBase}にかかります。`
    };
  }

  if (pattern === 2) {
    return {
      text: `-${absoluteBase}${toSuperscript(exponent)}`,
      answer: -Math.pow(absoluteBase, exponent),
      hint: `かっこがないので、累乗は${absoluteBase}だけにかかります。最後にマイナスを付けます。`
    };
  }

  if (pattern === 3) {
    return {
      text: `(-${absoluteBase})${toSuperscript(exponent)}`,
      answer: Math.pow(base, exponent),
      hint: `かっこがあるので、-${absoluteBase} 全体を${exponent}回かけます。`
    };
  }

  if (pattern === 4) {
    return {
      text: `(-${absoluteBase}${toSuperscript(exponent)})`,
      answer: -Math.pow(absoluteBase, exponent),
      hint: `かっこの中は -${absoluteBase}${toSuperscript(exponent)} です。累乗は${absoluteBase}だけにかかり、その結果にマイナスを付けます。`
    };
  }

  return {
    text: `${signedNumber(base)}${toSuperscript(exponent)}`,
    answer: Math.pow(base, exponent),
    hint: `累乗は同じ数を${exponent}回かけます。`
  };
}

function mixedSuperscript(value) {
  const map = { 2: "²", 3: "³" };
  return map[value] || String(value);
}

function makeMixedTerm(usePower = false) {
  if (usePower) {
    const base = randomInt(2, 5);
    const exponent = randomChoice([2, 3]);
    const value = Math.pow(base, exponent);
    return {
      value,
      display: `${base}${mixedSuperscript(exponent)}`
    };
  }

  const value = randomInt(2, 12);
  return {
    value,
    display: String(value)
  };
}

function makePlainMixedTerm(value) {
  return {
    value,
    display: String(value)
  };
}

function shuffleItems(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

function makeMixedOperators(termCount) {
  const operatorCount = termCount - 1;
  const profiles = {
    2: [
      ["+", "×"], ["×", "+"], ["-", "×"], ["×", "-"],
      ["+", "÷"], ["÷", "+"], ["-", "÷"], ["÷", "-"],
      ["×", "÷"], ["÷", "×"]
    ],
    3: [
      ["+", "-", "×"], ["+", "-", "÷"], ["+", "×", "÷"], ["-", "×", "÷"],
      ["×", "+", "-"], ["÷", "+", "-"], ["×", "÷", "+"], ["×", "÷", "-"]
    ],
    4: [
      ["+", "-", "×", "÷"], ["+", "×", "-", "÷"], ["-", "÷", "+", "×"],
      ["×", "+", "÷", "-"], ["÷", "-", "×", "+"], ["+", "×", "×", "-"],
      ["-", "÷", "+", "÷"], ["×", "-", "+", "×"]
    ]
  };
  const base = randomChoice(profiles[operatorCount] || profiles[2]);
  return shuffleItems(base).slice(0, operatorCount);
}

function avoidConsecutiveDivision(operators) {
  return operators.map((operator, index) => {
    if (operator === "÷" && operators[index - 1] === "÷") {
      return randomChoice(["+", "-", "×"]);
    }
    return operator;
  });
}

function tuneDivisionTerms(terms, operators) {
  operators.forEach((operator, index) => {
    if (operator !== "÷") return;
    const divisor = randomChoice([2, 3, 4, 5, 6, 7, 8, 9]);
    const quotient = randomInt(2, 12);
    terms[index] = makePlainMixedTerm(divisor * quotient);
    terms[index + 1] = makePlainMixedTerm(divisor);
  });
}

function ensurePowerTerm(terms, operators) {
  if (terms.some(term => /[²³]/.test(term.display))) return;
  const divisionIndexes = new Set();
  operators.forEach((operator, index) => {
    if (operator === "÷") {
      divisionIndexes.add(index);
      divisionIndexes.add(index + 1);
    }
  });
  const candidates = terms
    .map((_, index) => index)
    .filter(index => !divisionIndexes.has(index));
  const index = candidates.length ? randomChoice(candidates) : randomInt(0, terms.length - 1);
  terms[index] = makeMixedTerm(true);
}

function applyArithmetic(left, operator, right) {
  if (operator === "+") return left + right;
  if (operator === "-") return left - right;
  if (operator === "×") return left * right;
  return left / right;
}

function toJsOperator(operator) {
  if (operator === "×") return "*";
  if (operator === "÷") return "/";
  return operator;
}

function evaluateFlatMixedExpression(values, operators) {
  const workingValues = [...values];
  const workingOperators = [...operators];

  for (let index = 0; index < workingOperators.length;) {
    const operator = workingOperators[index];
    if (operator !== "×" && operator !== "÷") {
      index += 1;
      continue;
    }

    const left = workingValues[index];
    const right = workingValues[index + 1];
    const value = operator === "×" ? left * right : left / right;
    if (!Number.isInteger(value)) return null;
    workingValues.splice(index, 2, value);
    workingOperators.splice(index, 1);
  }

  return workingOperators.reduce((total, operator, index) => {
    return operator === "+" ? total + workingValues[index + 1] : total - workingValues[index + 1];
  }, workingValues[0]);
}

function evaluateMixedExpression(terms, operators, parenthesizedIndex = -1) {
  if (parenthesizedIndex > -1) {
    const parenthesizedValue = evaluateFlatMixedExpression(
      [terms[parenthesizedIndex].value, terms[parenthesizedIndex + 1].value],
      [operators[parenthesizedIndex]]
    );
    if (parenthesizedValue === null) return null;

    const values = terms.map(term => term.value);
    const reducedOperators = [...operators];
    values.splice(parenthesizedIndex, 2, parenthesizedValue);
    reducedOperators.splice(parenthesizedIndex, 1);
    return evaluateFlatMixedExpression(values, reducedOperators);
  }

  return evaluateFlatMixedExpression(terms.map(term => term.value), operators);
}

function evaluateLeftToRight(terms, operators) {
  return operators.reduce((total, operator, index) => {
    return applyArithmetic(total, operator, terms[index + 1].value);
  }, terms[0].value);
}

function formatMixedExpression(terms, operators, parenthesizedIndex = -1) {
  return terms.map((term, index) => {
    let text = term.display;
    if (parenthesizedIndex > -1 && index === parenthesizedIndex) text = `(${text}`;
    if (parenthesizedIndex > -1 && index === parenthesizedIndex + 1) text = `${text})`;
    if (index < operators.length) text += ` ${operators[index]} `;
    return text;
  }).join("");
}

function makeMixedChoices(answer, terms, operators) {
  const leftToRight = evaluateLeftToRight(terms, operators);
  const distractors = [
    Number.isInteger(leftToRight) ? leftToRight : null,
    -answer,
    answer + randomChoice([-12, -6, -3, 3, 6, 12]),
    answer + randomChoice([-8, -4, 4, 8])
  ].filter(value => Number.isInteger(value) && value !== answer);
  return makeIntegerChoices(answer, distractors);
}

function makeMixedQuestion() {
  const termCountByLevel = { 1: 3, 2: 4, 3: 5 };
  const level = state.selectedMixedLevel || 1;
  const termCount = termCountByLevel[level] || 3;
  const includeParentheses = !!state.mixedOptions.parentheses;
  const includePowers = !!state.mixedOptions.powers;
  const wantsNegativeAnswer = Math.random() < 0.35;

  for (let attempt = 0; attempt < 420; attempt += 1) {
    const powerIndex = includePowers ? randomInt(0, termCount - 1) : -1;
    const terms = Array.from({ length: termCount }, (_, index) => makeMixedTerm(index === powerIndex));
    const operators = avoidConsecutiveDivision(makeMixedOperators(termCount));
    tuneDivisionTerms(terms, operators);
    if (includePowers) ensurePowerTerm(terms, operators);
    const parenthesizedIndex = includeParentheses ? randomInt(0, termCount - 2) : -1;
    const answer = evaluateMixedExpression(terms, operators, parenthesizedIndex);

    if (
      answer !== null &&
      Number.isInteger(answer) &&
      Math.abs(answer) <= 300 &&
      (!wantsNegativeAnswer || answer < 0) &&
      operators.some(operator => operator === "×" || operator === "÷")
    ) {
      const expression = formatMixedExpression(terms, operators, parenthesizedIndex);
      return {
        text: `計算せよ：${expression}`,
        answer,
        choices: makeMixedChoices(answer, terms, operators),
        hint: "括弧、累乗、かけ算・割り算、足し算・引き算の順に計算します。"
      };
    }
  }

  if (wantsNegativeAnswer) {
    return {
      text: "計算せよ：3 - 4 × 2",
      answer: -5,
      choices: makeIntegerChoices(-5, [14, 2, 5]),
      hint: "かけ算・割り算を先に計算してから、足し算・引き算をします。"
    };
  }

  return {
    text: "計算せよ：8 ÷ 2 + 3 × 4",
    answer: 16,
    choices: makeIntegerChoices(16, [28, 14, -16]),
    hint: "かけ算・割り算を先に計算してから、足し算・引き算をします。"
  };
}

function leastCommonMultiple(a, b) {
  return Math.abs(a * b) / greatestCommonDivisor(a, b);
}

function formatCoefficient(coefficient, variable, isFirst = false) {
  const sign = coefficient < 0 ? "-" : "+";
  const absolute = Math.abs(coefficient);
  const body = absolute === 1 ? variable : `${absolute}${variable}`;
  if (isFirst) return coefficient < 0 ? `-${body}` : body;
  return `${sign} ${body}`;
}

function formatLinearEquation(xCoefficient, yCoefficient, constant) {
  return `${formatCoefficient(xCoefficient, "x", true)} ${formatCoefficient(yCoefficient, "y")} = ${constant}`;
}

function formatEquationMultiplier(label, multiplier) {
  return multiplier === 1 ? `${label}はそのまま` : `${label}を${multiplier}倍`;
}

function formatMultiplierPair(firstMultiplier, secondMultiplier) {
  return `${formatEquationMultiplier("①", firstMultiplier)}、${formatEquationMultiplier("②", secondMultiplier)}`;
}

function formatLinearSystemHtml(firstEquation, secondEquation, target, operationLabel) {
  return `
    <div class="system-question">
      <p>${escapeHtml(target)}を消すために係数をそろえたあと、${escapeHtml(operationLabel)} を計算した式として正しいものはどれ？</p>
      <div class="linear-system" aria-label="連立方程式">
        <span class="system-brace">{</span>
        <span class="system-equation">${escapeHtml(firstEquation)}</span>
        <span class="system-number">・・・①</span>
        <span class="system-equation">${escapeHtml(secondEquation)}</span>
        <span class="system-number">・・・②</span>
      </div>
    </div>
  `;
}

function combineEquations(firstEquation, secondEquation, operation) {
  const sign = operation === "subtract" ? -1 : 1;
  return {
    x: firstEquation.x + sign * secondEquation.x,
    y: firstEquation.y + sign * secondEquation.y,
    constant: firstEquation.constant + sign * secondEquation.constant
  };
}

function formatReducedEquation(equation) {
  const terms = [];
  if (equation.x !== 0) terms.push(formatCoefficient(equation.x, "x", true));
  if (equation.y !== 0) terms.push(formatCoefficient(equation.y, "y", terms.length === 0));
  const left = terms.length ? terms.join(" ") : "0";
  return `${left} = ${equation.constant}`;
}

function scaledEquation(xCoefficient, yCoefficient, constant, multiplier) {
  return {
    x: xCoefficient * multiplier,
    y: yCoefficient * multiplier,
    constant: constant * multiplier
  };
}

function formatEquationObject(equation) {
  return formatLinearEquation(equation.x, equation.y, equation.constant);
}

function makeBaseLinearSystem() {
  const solutionX = randomNonZeroInt(-6, 6);
  const solutionY = randomNonZeroInt(-6, 6);
  const firstX = maybeNegative(randomInt(1, 8), 0.35);
  const firstY = maybeNegative(randomInt(1, 8), 0.45);
  let secondX = maybeNegative(randomInt(1, 8), 0.45);
  let secondY = maybeNegative(randomInt(1, 8), 0.45);
  while (firstX*secondY === firstY*secondX) {
    secondX = maybeNegative(randomInt(1, 8), 0.45);
    secondY = maybeNegative(randomInt(1, 8), 0.45);
  }
  return {
    solutionX, solutionY,
    first: {
      x: firstX,
      y: firstY,
      constant: firstX * solutionX + firstY * solutionY
    },
    second: {
      x: secondX,
      y: secondY,
      constant: secondX * solutionX + secondY * solutionY
    }
  };
}

function coefficientToLatex(coefficient, variable, isFirst = false) {
  if (coefficient === 0) return "";
  const sign = coefficient < 0 ? "-" : "+";
  const absolute = Math.abs(coefficient);
  const body = absolute === 1 ? variable : `${absolute}${variable}`;
  if (isFirst) return coefficient < 0 ? `-${body}` : body;
  return `${sign} ${body}`;
}

function equationToLatex(equation) {
  return `${coefficientToLatex(equation.x, "x", true)} ${coefficientToLatex(equation.y, "y")} = ${equation.constant}`;
}

function fractionNumberToLatex(numerator, denominator) {
  if (numerator === 0) return "0";
  const sign = numerator < 0 ? "-" : "";
  return `${sign}\\frac{${Math.abs(numerator)}}{${denominator}}`;
}

function fractionCoefficientToLatex(numerator, denominator, variable, isFirst = false) {
  if (numerator === 0) return "";
  const sign = numerator < 0 ? "-" : "+";
  const absolute = Math.abs(numerator);
  const body = absolute === denominator
    ? variable
    : `\\frac{${absolute}}{${denominator}}${variable}`;
  if (isFirst) return numerator < 0 ? `-${body}` : body;
  return `${sign} ${body}`;
}

function signedFractionTermToLatex(numerator, denominator, variable, isFirst = false) {
  const sign = numerator < 0 ? "-" : "+";
  const absolute = Math.abs(numerator);
  const body = absolute === denominator
    ? variable
    : `\\frac{${absolute}}{${denominator}}${variable}`;
  if (isFirst) return numerator < 0 ? `-${body}` : body;
  return `${sign} ${body}`;
}

function fractionEquationPartsToLatex(parts) {
  return `${signedFractionTermToLatex(parts.xNumerator, parts.xDenominator, "x", true)} ${signedFractionTermToLatex(parts.yNumerator, parts.yDenominator, "y")} = ${fractionNumberToLatex(parts.constantNumerator, parts.constantDenominator)}`;
}

function decimalNumber(value) {
  return Number(value.toFixed(2)).toString();
}

function decimalCoefficientToLatex(value, variable, isFirst = false) {
  if (value === 0) return "";
  const sign = value < 0 ? "-" : "+";
  const absolute = Math.abs(value);
  const body = absolute === 1 ? variable : `${decimalNumber(absolute)}${variable}`;
  if (isFirst) return value < 0 ? `-${body}` : body;
  return `${sign} ${body}`;
}

function decimalEquationToLatex(equation, denominator) {
  return `${decimalCoefficientToLatex(equation.x / denominator, "x", true)} ${decimalCoefficientToLatex(equation.y / denominator, "y")} = ${decimalNumber(equation.constant / denominator)}`;
}

function formatClearChoice(firstMultiplier, secondMultiplier, firstEquationLatex, secondEquationLatex, note = "") {
  return `${formatMultiplierPair(firstMultiplier, secondMultiplier)}
tex:①' ${firstEquationLatex}
tex:②' ${secondEquationLatex}${note ? `\n${note}` : ""}`;
}

function formatSystemStepChoice(firstMultiplier, secondMultiplier, firstEquation, secondEquation, operationLabel, resultEquation) {
  return `${formatMultiplierPair(firstMultiplier, secondMultiplier)}
①' ${firstEquation}
②' ${secondEquation}
${operationLabel}：${resultEquation}`;
}

function makeLinearSystemClearQuestion(kind) {
  const system = makeBaseLinearSystem();
  const denominator = kind === "fraction"
    ? [2, 3, 4, 5][randomInt(0, 3)]
    : [10, 100][randomInt(0, 1)];
  if (kind === "fraction") {
    return makeLinearSystemFractionClearQuestion(system);
  }

  const firstLatex = decimalEquationToLatex(system.first, denominator);
  const secondLatex = equationToLatex(system.second);
  const firstClearedLatex = equationToLatex(system.first);
  const secondClearedLatex = equationToLatex(system.second);
  const wrongFirstMultiplier = denominator === 2 ? 3 : denominator - 1;
  const prompt = kind === "fraction"
    ? "①の分数をなくして、整数の式になおす変形はどれ？"
    : "①の小数をなくして、整数の式になおす変形はどれ？";
  const answerText = formatClearChoice(denominator, 1, firstClearedLatex, secondClearedLatex);
  const wrongSecondText = formatClearChoice(1, denominator, firstLatex, equationToLatex(scaledEquation(system.second.x, system.second.y, system.second.constant, denominator)));
  const wrongMultiplierText = formatClearChoice(wrongFirstMultiplier, 1, decimalEquationToLatex(scaledEquation(system.first.x, system.first.y, system.first.constant, wrongFirstMultiplier), denominator), secondClearedLatex);
  const unchangedText = formatClearChoice(1, 1, firstLatex, secondClearedLatex);

  return {
    text: `${prompt} ① ${firstLatex} ② ${secondLatex}`,
    html: formatLinearSystemLatexHtml(firstLatex, secondLatex, prompt),
    answerText,
    choices: makeTextChoices(answerText, [wrongSecondText, wrongMultiplierText, unchangedText]),
    hint: kind === "fraction"
      ? `①の分母が ${denominator} なので、①の両辺を ${denominator} 倍すると整数の式になります。`
      : `①は小数の式なので、①の両辺を ${denominator} 倍すると整数の式になります。`,
    compact: true,
    textChoices: true,
    htmlChoices: true
  };
}

function makeLinearSystemFractionClearQuestion(system) {
  // 真に分数の係数を使い、係数・右辺・連立の一意解を一緒に成立させる。
  const [xDenominator,yDenominator] = randomChoice([[2,3],[2,5],[3,4],[3,5],[4,5]]);
  const commonDenominator=leastCommonMultiple(xDenominator,yDenominator);
  // これらの分母は互いに素。既約で非整数の分子を選ぶ。
  const numerator=(d,sign)=>sign*randomChoice([1,2,3,4,5,6,7].filter(n=>greatestCommonDivisor(n,d)===1));
  const solutionX=system.solutionX,solutionY=system.solutionY;
  let xNumerator,yNumerator,first;
  do {
    xNumerator=numerator(xDenominator,Math.sign(system.first.x));
    yNumerator=numerator(yDenominator,Math.sign(system.first.y));
    const x=xNumerator*(commonDenominator/xDenominator),y=yNumerator*(commonDenominator/yDenominator);
    first={x,y,constant:x*solutionX+y*solutionY};
  }while(first.constant===0);
  let second={...system.second};
  while(first.x*second.y===first.y*second.x){
    const x=randomNonZeroInt(-6,6),y=randomNonZeroInt(-6,6);
    second={x,y,constant:x*solutionX+y*solutionY};
  }
  const parts={xNumerator,xDenominator,yNumerator,yDenominator,
    constantNumerator:first.constant,constantDenominator:commonDenominator};
  const firstLatex=fractionEquationPartsToLatex(parts),secondLatex=equationToLatex(second);
  const cleared=equationToLatex(first),rhs=fractionNumberToLatex(parts.constantNumerator,commonDenominator);
  const wrongX=coefficientToLatex(first.x,"x",true)+" "+signedFractionTermToLatex(yNumerator,yDenominator,"y")+" = "+rhs;
  const wrongY=signedFractionTermToLatex(xNumerator,xDenominator,"x",true)+" "+coefficientToLatex(first.y,"y")+" = "+rhs;
  const wrongRhs=coefficientToLatex(first.x,"x",true)+" "+coefficientToLatex(first.y,"y")+" = "+rhs;
  const answerText=formatClearChoice(commonDenominator,1,cleared,secondLatex);
  const choices=makeTextChoices(answerText,[wrongX,wrongY,wrongRhs].map(v=>formatClearChoice(commonDenominator,1,v,secondLatex)));
  return {
    text:"①の分数をなくして、整数の式になおす変形はどれ？ ① "+firstLatex+" ② "+secondLatex,
    html:formatLinearSystemLatexHtml(firstLatex,secondLatex,"①の分数をなくして、整数の式になおす変形はどれ？"),
    answerText,choices,
    hint:"分母は "+xDenominator+" と "+yDenominator+"。最小公倍数 "+commonDenominator+" を①の左辺と右辺の両辺全体にかける。",
    compact:true,textChoices:true,htmlChoices:true,
    auditLinear:{kind:"fraction",parts,first,second,solutionX,solutionY,commonDenominator}
  };
}

function makeLinearSystemStepQuestion() {
  const target = Math.random() < 0.5 ? "x" : "y";
  const solutionX = randomNonZeroInt(-6, 6);
  const solutionY = randomNonZeroInt(-6, 6);
  let firstX = maybeNegative(randomInt(1, 8), 0.3);
  let secondX = maybeNegative(randomInt(1, 8), 0.45);
  let firstY = maybeNegative(randomInt(1, 8), 0.35);
  let secondY = maybeNegative(randomInt(1, 8), 0.45);

  while ((target === "x" && Math.abs(firstX) === Math.abs(secondX))
    || (target === "y" && Math.abs(firstY) === Math.abs(secondY))
    || firstX*secondY === firstY*secondX) {
    secondX=maybeNegative(randomInt(1,8),0.45);secondY=maybeNegative(randomInt(1,8),0.45);
  }

  const firstConstant = firstX * solutionX + firstY * solutionY;
  const secondConstant = secondX * solutionX + secondY * solutionY;
  const firstTarget = target === "x" ? Math.abs(firstX) : Math.abs(firstY);
  const secondTarget = target === "x" ? Math.abs(secondX) : Math.abs(secondY);
  const lcm = leastCommonMultiple(firstTarget, secondTarget);
  const firstMultiplier = lcm / firstTarget;
  const secondMultiplier = lcm / secondTarget;
  const otherTarget = target === "x" ? "y" : "x";

  const firstEquation = formatLinearEquation(firstX, firstY, firstConstant);
  const secondEquation = formatLinearEquation(secondX, secondY, secondConstant);
  const firstTargetSigned = target === "x" ? firstX : firstY;
  const secondTargetSigned = target === "x" ? secondX : secondY;
  const operation = firstTargetSigned * secondTargetSigned > 0 ? "subtract" : "add";
  const operationLabel = operation === "subtract" ? "①' - ②'" : "①' + ②'";
  const wrongOperation = operation === "subtract" ? "add" : "subtract";
  const wrongOperationLabel = wrongOperation === "subtract" ? "①' - ②'" : "①' + ②'";

  const makeTransformed = (firstChoiceMultiplier, secondChoiceMultiplier) => {
    const firstScaled = scaledEquation(firstX, firstY, firstConstant, firstChoiceMultiplier);
    const secondScaled = scaledEquation(secondX, secondY, secondConstant, secondChoiceMultiplier);
    return {
      first: firstScaled,
      second: secondScaled,
      firstText: formatEquationObject(firstScaled),
      secondText: formatEquationObject(secondScaled)
    };
  };

  const transformed = makeTransformed(firstMultiplier, secondMultiplier);
  const correctResult = formatReducedEquation(combineEquations(transformed.first, transformed.second, operation));
  const wrongOperationResult = formatReducedEquation(combineEquations(transformed.first, transformed.second, wrongOperation));
  const makeChoice = (firstChoiceMultiplier, secondChoiceMultiplier, choiceOperationLabel, resultEquation) => {
    const choiceTransformed = makeTransformed(firstChoiceMultiplier, secondChoiceMultiplier);
    return formatSystemStepChoice(
      firstChoiceMultiplier,
      secondChoiceMultiplier,
      choiceTransformed.firstText,
      choiceTransformed.secondText,
      choiceOperationLabel,
      resultEquation
    );
  };
  const answerText = makeChoice(firstMultiplier, secondMultiplier, operationLabel, correctResult);
  const wrongOperationText = makeChoice(firstMultiplier, secondMultiplier, wrongOperationLabel, wrongOperationResult);
  const swappedTransformed = makeTransformed(secondMultiplier, firstMultiplier);
  const swappedResult = formatReducedEquation(combineEquations(swappedTransformed.first, swappedTransformed.second, operation));
  const swappedText = makeChoice(secondMultiplier, firstMultiplier, operationLabel, swappedResult);
  const wrongResult = target === "x"
    ? formatReducedEquation({ x: 0, y: combineEquations(transformed.first, transformed.second, operation).y - 2, constant: combineEquations(transformed.first, transformed.second, operation).constant })
    : formatReducedEquation({ x: combineEquations(transformed.first, transformed.second, operation).x + 2, y: 0, constant: combineEquations(transformed.first, transformed.second, operation).constant });
  const wrongResultText = makeChoice(firstMultiplier, secondMultiplier, operationLabel, wrongResult);
  return {
    text: `次の連立方程式で、${target}を消すために係数をそろえたあと、${operationLabel} を計算した式として正しいものはどれ？ ① ${firstEquation} ② ${secondEquation}`,
    html: formatLinearSystemHtml(firstEquation, secondEquation, target, operationLabel),
    answerText,
    choices: makeTextChoices(answerText, [wrongOperationText, swappedText, wrongResultText]),
    hint: `${target}の係数は ${firstTarget} と ${secondTarget} なので、最小公倍数の ${lcm} にそろえます。係数が同じ符号なら引く、反対の符号なら足します。${otherTarget}ではなく、消したい ${target} を見ます。`,
    compact: true,
    textChoices: true,
    auditLinear:{kind:"integer",target,solutionX,solutionY,first:{x:firstX,y:firstY,constant:firstConstant},second:{x:secondX,y:secondY,constant:secondConstant},firstMultiplier,secondMultiplier,operation}
  };
}

function makeLinearSystemQuestion() {
  const makers = {
    integer: makeLinearSystemStepQuestion,
    fraction: () => makeLinearSystemClearQuestion("fraction"),
    decimal: () => makeLinearSystemClearQuestion("decimal")
  };
  const selectedTypes = state.selectedLinearTypes.length
    ? state.selectedLinearTypes
    : ["integer"];
  const type = selectedTypes[randomInt(0, selectedTypes.length - 1)];
  return makers[type]();
}

function simplifyRadicand(n) {
  let outside = 1;
  let inside = n;
  for (let factor = 2; factor * factor <= inside; factor++) {
    const square = factor * factor;
    while (inside % square === 0) {
      outside *= factor;
      inside /= square;
    }
  }
  return { outside, inside };
}

function greatestCommonDivisor(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const next = x % y;
    x = y;
    y = next;
  }
  return x;
}

function radicalText(coefficient, radicand) {
  if (radicand === 1) return String(coefficient);
  if (coefficient === 1) return `√${radicand}`;
  if (coefficient === -1) return `-√${radicand}`;
  return `${coefficient}√${radicand}`;
}

function rationalizedText(numerator, radicand) {
  const divisor = greatestCommonDivisor(numerator, radicand);
  const reducedNumerator = numerator / divisor;
  const reducedDenominator = radicand / divisor;
  const numeratorText = radicalText(reducedNumerator, radicand);
  if (reducedDenominator === 1) return numeratorText;
  return `${numeratorText}/${reducedDenominator}`;
}

function unreducedRationalizedText(numerator, radicand) {
  return `${radicalText(numerator, radicand)}/${radicand}`;
}

function radicalQuotientText(numeratorRadicand, denominatorRadicand) {
  if (numeratorRadicand === denominatorRadicand) return "1";
  const denominator = denominatorRadicand;
  const product = numeratorRadicand * denominatorRadicand;
  const simplified = simplifyRadicand(product);
  const divisor = greatestCommonDivisor(simplified.outside, denominator);
  const reducedCoefficient = simplified.outside / divisor;
  const reducedDenominator = denominator / divisor;
  const numeratorText = radicalText(reducedCoefficient, simplified.inside);
  if (reducedDenominator === 1) return numeratorText;
  return `${numeratorText}/${reducedDenominator}`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function rootMathMl(radicand) {
  return `<span class="root-expression" aria-label="ルート${escapeHtml(radicand)}"><span class="root-sign" aria-hidden="true">√</span><span class="root-radicand">${escapeHtml(radicand)}</span></span>`;
}

function renderLatex(tex) {
  if (window.katex) {
    return katex.renderToString(tex, {
      displayMode: false,
      throwOnError: false,
      strict: "ignore"
    });
  }
  return null;
}

function inlineLatex(tex) {
  return renderLatex(tex) || escapeHtml(tex);
}

function formatLinearSystemLatexHtml(firstLatex, secondLatex, prompt) {
  return `
    <div class="system-question">
      <p>${escapeHtml(prompt)}</p>
      <div class="linear-system" aria-label="連立方程式">
        <span class="system-brace">{</span>
        <span class="system-equation">${inlineLatex(firstLatex)}</span>
        <span class="system-number">・・・①</span>
        <span class="system-equation">${inlineLatex(secondLatex)}</span>
        <span class="system-number">・・・②</span>
      </div>
    </div>
  `;
}

function formatSystemChoiceHtml(value) {
  return String(value)
    .split("\n")
    .map(line => {
      if (line.startsWith("tex:")) {
        const content = line.slice(4);
        const separator = content.indexOf(" ");
        if (separator > -1) {
          return `${escapeHtml(content.slice(0, separator))} ${inlineLatex(content.slice(separator + 1))}`;
        }
        return inlineLatex(content);
      }
      return escapeHtml(line);
    })
    .join("<br>");
}

function termToLatex(value) {
  const raw = String(value);
  const rootMatch = raw.match(/^(-?\d*)√(\d+)$/);
  if (rootMatch) {
    const coefficient = rootMatch[1];
    const radicand = rootMatch[2];
    if (coefficient === "") return `\\sqrt{${radicand}}`;
    if (coefficient === "-") return `-\\sqrt{${radicand}}`;
    return `${coefficient}\\sqrt{${radicand}}`;
  }
  return raw;
}

function termToMathMl(value) {
  const raw = String(value);
  const rootMatch = raw.match(/^(-?\d*)√(\d+)$/);
  if (rootMatch) {
    const coefficient = rootMatch[1];
    const radicand = rootMatch[2];
    const root = `<msqrt><mn>${escapeHtml(radicand)}</mn></msqrt>`;
    if (coefficient === "") return root;
    if (coefficient === "-") return `<mo>-</mo>${root}`;
    return `<mn>${escapeHtml(coefficient)}</mn>${root}`;
  }
  if (/^-?\d+$/.test(raw)) return `<mn>${escapeHtml(raw)}</mn>`;
  return `<mtext>${escapeHtml(raw)}</mtext>`;
}

function formatTerm(value) {
  const raw = String(value);
  let html = "";
  let lastIndex = 0;
  for (const match of raw.matchAll(/(-?\d*)√(\d+)/g)) {
    html += escapeHtml(raw.slice(lastIndex, match.index));
    html += renderLatex(termToLatex(match[0])) || (
      `${escapeHtml(match[1])}${rootMathMl(match[2])}`
    );
    lastIndex = match.index + match[0].length;
  }
  html += escapeHtml(raw.slice(lastIndex));
  return html;
}

function formatPlainRootTerm(value) {
  const raw = String(value);
  let html = "";
  let lastIndex = 0;
  for (const match of raw.matchAll(/(-?\d*)√(\d+)/g)) {
    html += escapeHtml(raw.slice(lastIndex, match.index));
    html += `${escapeHtml(match[1])}${rootMathMl(match[2])}`;
    lastIndex = match.index + match[0].length;
  }
  html += escapeHtml(raw.slice(lastIndex));
  return html;
}

function formatStackedFraction(numerator, denominator) {
  return `<span class="fraction-stack"><span class="fraction-top">${formatTerm(numerator)}</span><span class="fraction-bottom">${formatTerm(denominator)}</span></span>`;
}

function formatPlainRootFraction(numerator, denominator) {
  return `<span class="fraction-stack"><span class="fraction-top">${formatPlainRootTerm(numerator)}</span><span class="fraction-bottom">${formatPlainRootTerm(denominator)}</span></span>`;
}

function formatMath(value) {
  const raw = String(value);
  // Keypad serializes stacked fractions with grouping. Preserve the horizontal line in feedback/history.
  const stacked=raw.match(/^\((.+)\)\/\((.+)\)$/);
  if(stacked && typeof JuniorMathExpression!=="undefined" && JuniorMathExpression.parse(raw)){
    return `<span class="fraction-stack"><span class="fraction-top">${mathEntryLatex(stacked[1])||formatTerm(stacked[1])}</span><span class="fraction-bottom">${mathEntryLatex(stacked[2])||formatTerm(stacked[2])}</span></span>`;
  }
  const fractionPattern = /(\d*√\d+|\d+)\/(\d*√\d+|\d+)/g;
  let html = "";
  let lastIndex = 0;
  for (const match of raw.matchAll(fractionPattern)) {
    html += formatTerm(raw.slice(lastIndex, match.index));
    const fractionLatex = `\\frac{${termToLatex(match[1])}}{${termToLatex(match[2])}}`;
    html += renderLatex(fractionLatex) || formatStackedFraction(match[1], match[2]);
    lastIndex = match.index + match[0].length;
  }
  html += formatTerm(raw.slice(lastIndex));
  return html;
}

function formatAnswerChoice(value) {
  const raw = String(value);
  const fractionPattern = /(-?\d*√\d+|-?\d+)\/(-?\d*√\d+|-?\d+)/g;
  let html = "";
  let lastIndex = 0;
  for (const match of raw.matchAll(fractionPattern)) {
    html += formatPlainRootTerm(raw.slice(lastIndex, match.index));
    html += formatPlainRootFraction(match[1], match[2]);
    lastIndex = match.index + match[0].length;
  }
  html += formatPlainRootTerm(raw.slice(lastIndex));
  return html.replaceAll("\n", "<br>");
}

function answerChoiceToLatex(value) {
  const raw = String(value).trim();
  const fractionMatch = raw.match(/^(-?\d*√\d+|-?\d+)\/(-?\d*√\d+|-?\d+)$/);
  if (fractionMatch) {
    return `\\frac{${termToLatex(fractionMatch[1])}}{${termToLatex(fractionMatch[2])}}`;
  }
  if (/^-?\d*√\d+$/.test(raw)) return termToLatex(raw);
  if (/^-?\d+$/.test(raw)) return raw;
  return null;
}

function formatChoice(value) {
  const raw = String(value);
  const latex = answerChoiceToLatex(raw);
  if (latex) return renderLatex(latex) || formatMath(raw).replaceAll("\n", "<br>");
  return formatMath(raw).replaceAll("\n", "<br>");
}

function makeRadicalTransformQuestion() {
  const bases = [2, 3, 5, 6, 7, 10, 11, 13];
  const base = randomChoice(bases);
  const multiplier = randomInt(2, 8);
  const radicand = base * multiplier * multiplier;
  const simplified = simplifyRadicand(radicand);
  return {
    text: `計算せよ：√${radicand}`,
    answerText: radicalText(simplified.outside, simplified.inside),
    hint: `√${radicand} の中から、2² や 3² のような平方数を外に出します。`
  };
}

function makeRadicalRationalizeQuestion() {
  const rationalizeCases = [
    { numerator: 1, radicand: 2 },
    { numerator: 2, radicand: 2 },
    { numerator: 4, radicand: 2 },
    { numerator: 3, radicand: 3 },
    { numerator: 6, radicand: 3 },
      { numerator: 5, radicand: 5 },
      { numerator: 3, radicand: 6 },
      { numerator: 6, radicand: 6 },
      { numerator: 7, radicand: 2 },
      { numerator: 8, radicand: 3 },
      { numerator: 9, radicand: 5 },
      { numerator: 10, radicand: 7 },
      { numerator: 4, radicand: 10 }
  ];
  const selectedCase = rationalizeCases[randomInt(0, rationalizeCases.length - 1)];
  const numerator = selectedCase.numerator;
  const radicand = selectedCase.radicand;
  const unreduced = unreducedRationalizedText(numerator, radicand);
  const reduced = rationalizedText(numerator, radicand);
  return {
    text: `計算せよ：${numerator}/√${radicand} を有理化`,
    answerText: reduced,
    hint: unreduced === reduced
      ? `分母の √${radicand} を消すために、分母と分子の両方に √${radicand} をかけます。`
      : `分母と分子に √${radicand} をかけると ${unreduced}。そこから約分して ${reduced} にします。`
  };
}

function makeRadicalArithmeticQuestion() {
  const bases = [2, 3, 5, 6, 7, 10, 11, 13];
  const type = randomInt(1, 4);

  if (type === 1 || type === 2) {
    const base = randomChoice(bases);
    const a = randomInt(2, 9);
    const b = randomInt(1, a - 1);
    const op = type === 1 ? "+" : "-";
    const answerCoefficient = op === "+" ? a + b : a - b;
    return {
      text: `計算せよ：${radicalText(a, base)} ${op} ${radicalText(b, base)}`,
      answerText: radicalText(answerCoefficient, base),
      hint: `同じ √${base} どうしなので、前の数だけを計算します。`
    };
  }

  if (type === 3) {
    const left = randomChoice(bases);
    let right = randomChoice(bases);
    while (right === left) right = randomChoice(bases);
    const product = left * right;
    const simplified = simplifyRadicand(product);
    return {
      text: `計算せよ：√${left} × √${right}`,
      answerText: radicalText(simplified.outside, simplified.inside),
      hint: `根号どうしのかけ算は、中の数をかけてから、できるだけ簡単にします。`
    };
  }

  const numerator = randomChoice(bases);
  let denominator = randomChoice(bases);
  while (denominator === numerator) denominator = randomChoice(bases);
  const answer = radicalQuotientText(numerator, denominator);
  return {
    text: `計算せよ：√${numerator} ÷ √${denominator}`,
    answerText: answer,
    hint: numerator === denominator
      ? `同じ数の平方根どうしを割るので、答えは1です。`
      : `√${numerator} ÷ √${denominator} は √${numerator}/√${denominator} と考え、分母を有理化します。`
  };
}

function makeRadicalQuestion() {
  const makers = {
    transform: makeRadicalTransformQuestion,
    rationalize: makeRadicalRationalizeQuestion,
    arithmetic: makeRadicalArithmeticQuestion
  };
  const selectedTypes = state.selectedRadicalTypes.length
    ? state.selectedRadicalTypes
    : ["transform", "rationalize", "arithmetic"];
  const type = selectedTypes[randomInt(0, selectedTypes.length - 1)];
  return makers[type]();
}

function makeChoices(answer) {
  return makeIntegerChoices(answer);
}

function makeRadicalChoices(answerText) {
  const choices = new Set([answerText]);
  const radicalMatch = String(answerText).match(/^(-?\d*)√(\d+)(?:\/(\d+))?$/);
  const radicands = [2, 3, 5, 6, 7, 10, 11, 13];
  const samples = [];

  if (radicalMatch) {
    const coefficientText = radicalMatch[1];
    const coefficient = coefficientText === "" ? 1 : coefficientText === "-" ? -1 : Number(coefficientText);
    const radicand = Number(radicalMatch[2]);
    const denominator = radicalMatch[3] ? Number(radicalMatch[3]) : 1;
    const coefficientCandidates = [
      coefficient + 1,
      coefficient - 1,
      -coefficient,
      coefficient === 1 ? 2 : 1
    ].filter(value => value !== 0);
    coefficientCandidates.forEach(value => {
      const term = radicalText(value, radicand);
      samples.push(denominator === 1 ? term : `${term}/${denominator}`);
    });
    samples.push(radicalText(coefficient, randomChoice(radicands.filter(value => value !== radicand))));
    if (denominator !== 1) {
      samples.push(radicalText(coefficient, radicand));
      samples.push(`${radicalText(coefficient, radicand)}/${denominator + 1}`);
    }
  }

  samples.push(
    "√2", "2√2", "3√2", "√3", "2√3", "3√3",
    "√5", "2√5", "3√5", "√6", "2√6", "√7", "2√7",
    "√10", "2√10", "√11", "3√11", "√13", "2√13",
    "√2/2", "2√3/3", "3√5/5", "5√7/7"
  );
  while (choices.size < 4) {
    choices.add(samples[randomInt(0, samples.length - 1)]);
  }
  return [...choices].sort(() => Math.random() - 0.5);
}

function buildQuestion(unit, options) {
  const q = unit.makeQuestion(options);
  const graph=typeof functionGraphData==="function" ? functionGraphData(q,unit.id) : null;
  const answer=String(q.answerText??q.answer);
  const raw=q.choices || (q.answerText ? makeRadicalChoices(q.answerText) : makeChoices(q.answer));
  // 旧四則混合などの5択も、正答を残したまま4択に統一。
  const seen=new Set(), wrong=[];
  for(const v of raw){const k=String(v);if(k!==answer&&!seen.has(k)){seen.add(k);wrong.push(v);}}
  const right=raw.find(v=>String(v)===answer)??(q.answerText??q.answer);
  const chosen=wrong.slice(0,3);
  const choices=[right,...chosen];
  for(let j=choices.length-1;j>0;j--){const k=randomInt(0,j);[choices[j],choices[k]]=[choices[k],choices[j]];}
  return {
    graph,
    ...q,
    ...(unit.id.startsWith("basic-")?{html:q.geometrySvg?'<span class="basic-question">'+formatMath(q.geometryPrompt||q.text)+'</span><div class="math-angle-diagram">'+q.geometrySvg+'</div>':'<span class="basic-question">'+formatMath(q.text)+'</span>'}:{}),
    choices
  };
}

function renderHome() {
  gradeBoard.innerHTML = units.map((group, index) => `
    <button class="unit-card grade-card" type="button" data-grade-index="${index}">
      <strong>中${index + 1}</strong>
    </button>
  `).join("");

  gradeBoard.querySelectorAll(".grade-card").forEach(button => {
    button.addEventListener("click", () => {
      state.selectedGradeIndex = Number(button.dataset.gradeIndex);
      renderUnitSelect(state.selectedGradeIndex);
      show("unit");
    });
  });
}

function renderUnitSelect(gradeIndex) {
  const group=units[gradeIndex];
  state.selectedGradeIndex=gradeIndex;
  gradeTitle.textContent=group.grade+'・学習分野';
  backGradeButton.textContent='← 学年を選び直す';
  unitBoard.innerHTML='<div class="unit-grid">'+group.topics.map((t,i)=>
    '<button class="unit-card topic-card" type="button" data-topic="'+i+'"><strong>'+escapeHtml(t.title)+'</strong><span>'+t.items.length+'単元</span></button>').join('')+'</div>';
  unitBoard.querySelectorAll('.topic-card').forEach(button=>button.addEventListener('click',()=>{
    state.selectedTopicIndex=Number(button.dataset.topic);
    renderSubunitSelect(gradeIndex,state.selectedTopicIndex);
    show('topic');
  }));
}
function renderSubunitSelect(gradeIndex,topicIndex) {
  const group=units[gradeIndex], topic=group.topics[topicIndex] || group.topics[0];
  state.selectedGradeIndex=gradeIndex;state.selectedTopicIndex=group.topics.indexOf(topic);
  gradeTitle.textContent=group.grade+'：'+topic.title;
  backGradeButton.textContent='← 大単元を選び直す';
  unitBoard.innerHTML='<div class="unit-grid">'+topic.items.map(unit=>
    '<button class="unit-card" type="button" data-unit="'+escapeHtml(unit.id)+'"><strong>'+escapeHtml(unit.title)+'</strong><span>'+escapeHtml(unit.description)+'</span></button>').join('')+'</div>';
  unitBoard.querySelectorAll('.unit-card').forEach(button=>button.addEventListener('click',()=>{
    const unit={...topic.items.find(u=>u.id===button.dataset.unit),grade:group.grade+'・'+topic.title};
    if(unit.id==='linear-system-align') openLinearSetup(unit);
    else if(unit.id==='mixed') openMixedSetup(unit);
    else if(unit.id==='algebra-expression') openAlgebraSetup(unit);
    else if(unit.id==='radical') openRadicalSetup(unit);
    else openReady(unit);
  }));
}
function showSelectedUnitList() {
  if(state.selectedUnit?.quickType){goToEarlierView("home");return;}
  goToEarlierView("topic");
}
function paintView(view) {
  homeView.classList.toggle("hidden", view !== "home");
  unitView.classList.toggle("hidden", view !== "unit" && view !== "topic");
  unitView.classList.toggle("is-topic",view==="topic");
  linearSetupView.classList.toggle("hidden", view !== "linearSetup");
  mixedSetupView.classList.toggle("hidden", view !== "mixedSetup");
  algebraSetupView.classList.toggle("hidden", view !== "algebraSetup");
  radicalSetupView.classList.toggle("hidden", view !== "radicalSetup");
  readyView.classList.toggle("hidden", view !== "ready");
  quizView.classList.toggle("hidden", view !== "quiz");
  resultView.classList.toggle("hidden", view !== "result");
  if(view==="home") window.MathQuickHub?.refresh();
}

// A separate browser entry for each visible screen. The history state holds
// route identifiers only; live quiz answers stay in the page's memory.
const historyKey = "okuponMathRoute";
const routes = new Map();
const sessionKey = Date.now().toString(36) + Math.random().toString(36).slice(2);
const controls = [...document.querySelectorAll('input[type="checkbox"], input[type="radio"]')];
let journey = [];
let routeNumber = 0;
let restoringRoute = false;
let quizTimer = null;
const routeViews = new Set(["home", "unit", "topic", "linearSetup", "mixedSetup", "algebraSetup", "radicalSetup", "ready", "quiz", "result"]);

function latestRoute() {
  return journey[journey.length - 1];
}

function newRoute(view) {
  return { view, key: sessionKey + ":" + (++routeNumber), grade: state.selectedGradeIndex, topic: state.selectedTopicIndex, unitId: state.selectedUnit?.id || null };
}

function routeState() {
  return { [historyKey]: journey };
}

function validJourney(value) {
  return Array.isArray(value) && value.length > 0 && value[0]?.view === "home"
    && value.every(route => route && routeViews.has(route.view) && typeof route.key === "string"
      && Number.isInteger(route.grade) && !!units[route.grade]);
}

function putHistory(method) {
  try { window.history[method](routeState(), ""); } catch (_) {
    // In embedded/file viewers without History API support, in-app controls still work.
  }
}

function stashCurrentRoute() {
  const route = latestRoute();
  if (!route) return;
  const snapshot = {
    state: { ...state, history: [...state.history] },
    controls: controls.map(input => input.checked)
  };
  if (route.view === "quiz") {
    snapshot.quiz = {
      unit: unitLabel.textContent,
      title: quizTitle.textContent,
      round: roundBadge.textContent,
      progress: progressFill.style.width,
      text: questionText.innerHTML, textClass: questionText.className,
      instruction: questionInstruction?.textContent || "",
      choices: choiceList.innerHTML, choiceClass: choiceList.className,
      feedback: feedback.innerHTML, feedbackClass: feedback.className,
      stamp: answerStamp.className,
      retryHidden: nextButton.classList.contains("hidden"),
      resume: quizTimer !== null
    };
    if (quizTimer !== null) { clearTimeout(quizTimer); quizTimer = null; }
  }
  routes.set(route.key, snapshot);
}

function restoreQuiz(snapshot) {
  unitLabel.textContent = snapshot.unit;
  quizTitle.textContent = snapshot.title;
  roundBadge.textContent = snapshot.round;
  progressFill.style.width = snapshot.progress;
  questionText.innerHTML = snapshot.text;
  if(questionInstruction) questionInstruction.textContent = snapshot.instruction || "正しい答えを選んでください";
  questionText.className = snapshot.textClass;
  choiceList.innerHTML = snapshot.choices;
  choiceList.className = snapshot.choiceClass;
  feedback.innerHTML = snapshot.feedback;
  feedback.className = snapshot.feedbackClass;
  answerStamp.className = snapshot.stamp;
  const finished = state.index >= state.questionCount;
  nextButton.textContent = finished || (state.graphAdvanceReady && state.index===state.questionCount-1) ? "結果を見る" : state.graphAdvanceReady ? "次の問題へ" : state.locked && state.missedCurrent && (state.questions[state.index]?.graph || choiceList.classList.contains("numeric-retry") || state.selectedUnit?.quickType) ? "もう一度挑戦" : "次へ";
  nextButton.classList.toggle("hidden", !finished && snapshot.retryHidden);
  bindChoices();
  syncNumberEntry();
  window.MathQuickHub?.decorateQuestion();
  if (snapshot.resume && !finished) scheduleQuizAdvance(0);
}

function show(view) {
  if (!restoringRoute && view !== latestRoute()?.view) {
    stashCurrentRoute();
    journey = [...journey, newRoute(view)];
    putHistory(journey.length === 1 ? "replaceState" : "pushState");
  }
  paintView(view);
}

function restoreRoute(route) {
  const snapshot = routes.get(route.key);
  if(!snapshot && ["quiz","result"].includes(route.view) && String(route.unitId).startsWith("quick-")){
    state.selectedGradeIndex=route.grade;state.selectedUnit=null;journey=[newRoute("home")];putHistory("replaceState");paintView("home");return;
  }
  if (snapshot) {
    Object.assign(state, snapshot.state, { history: [...snapshot.state.history] });
    controls.forEach((input, i) => { input.checked = snapshot.controls[i]; });
  } else {
    const group = units[route.grade];
    const unit = group.items.find(item => item.id === route.unitId && !item.disabled);
    state.selectedGradeIndex = route.grade;
    state.selectedTopicIndex = Number.isInteger(route.topic)?route.topic:0;
    state.selectedUnit = unit ? {...unit,grade:group.grade+'・'+(group.topics[state.selectedTopicIndex]?.title||'')} : null;
  }

  restoringRoute = true;
  try {
    switch (route.view) {
      case "home": paintView("home"); break;
      case "unit": renderUnitSelect(route.grade); paintView("unit"); break;
      case "topic": renderSubunitSelect(route.grade,route.topic||0);paintView("topic");break;
      case "linearSetup": paintView(route.view); updateLinearStartState(); break;
      case "mixedSetup": paintView(route.view); updateMixedSetupNote(); break;
      case "algebraSetup": paintView(route.view); updateAlgebraSetupNote(); break;
      case "radicalSetup": paintView(route.view); updateRadicalStartState(); break;
      case "quiz":
        if (snapshot?.quiz) { paintView("quiz"); restoreQuiz(snapshot.quiz); break; }
        // After a full reload, do not regenerate a lost attempt implicitly.
        if (state.selectedUnit) { openReady(state.selectedUnit); break; }
        renderUnitSelect(route.grade); paintView("unit"); break;
      case "result":
        if (snapshot) { showResult(false); break; }
        if (state.selectedUnit) { openReady(state.selectedUnit); break; }
        renderUnitSelect(route.grade); paintView("unit"); break;
      case "ready":
        if (state.selectedUnit) { openReady(state.selectedUnit); break; }
        renderUnitSelect(route.grade); paintView("unit"); break;
    }
  } finally { restoringRoute = false; }
}

function goToEarlierView(view) {
  const index = journey.map(route => route.view).lastIndexOf(view);
  const distance = index - journey.length + 1;
  if (index >= 0 && distance < 0 && window.history.state?.[historyKey]?.at(-1)?.key === latestRoute()?.key) {
    window.history.go(distance);
    return;
  }
  if (view === "unit") renderUnitSelect(state.selectedGradeIndex);
  if(view==="topic") renderSubunitSelect(state.selectedGradeIndex,state.selectedTopicIndex);
  show(view);
}

window.addEventListener("popstate", event => {
  const previousJourney = event.state?.[historyKey];
  if (!validJourney(previousJourney)) return;
  stashCurrentRoute();
  journey = previousJourney;
  restoreRoute(latestRoute());
});

function scheduleQuizAdvance(delay) {
  clearTimeout(quizTimer);
  quizTimer = setTimeout(() => {
    quizTimer = null;
    if (latestRoute()?.view !== "quiz") return;
    state.index += 1;
    if (state.quizMode === "practice") {state.missedCurrent = false;state.firstWrongChoice=null;}
    if (state.index >= state.questionCount) {
      progressFill.style.width = "100%";
      showResult();
    } else {
      renderQuestion();
    }
  }, delay);
}

function getSelectedQuestionCount(inputs = questionCountInputs) {
  const selected = inputs.find(input => input.checked);
  return selected ? Number(selected.value) : 10;
}

function setQuestionCount(value, sourceInputs = []) {
  state.questionCount = Number(value);
  [...questionCountInputs, ...linearQuestionCountInputs, ...mixedQuestionCountInputs, ...algebraQuestionCountInputs, ...setupQuestionCountInputs].forEach(input => {
    if (!sourceInputs.includes(input)) {
      input.checked = Number(input.value) === state.questionCount;
    }
  });
}

function openLinearSetup(unit) {
  state.selectedUnit = unit;
  setQuestionCount(getSelectedQuestionCount());
  show("linearSetup");
  updateLinearStartState();
}

function getSelectedLinearTypes() {
  return linearTypeInputs
    .filter(input => input.checked)
    .map(input => input.value);
}

function updateLinearStartState() {
  const selectedTypes = getSelectedLinearTypes();
  const hasSelection = selectedTypes.length > 0;
  startLinearButton.disabled = !hasSelection;
  linearSetupNote.textContent = hasSelection
    ? "複数選ぶと、選んだ形式からランダムに出題します。"
    : "少なくとも1つ選んでください。";
}

function startLinearQuiz() {
  state.selectedLinearTypes = getSelectedLinearTypes();
  setQuestionCount(getSelectedQuestionCount(linearQuestionCountInputs), linearQuestionCountInputs);
  openReady(state.selectedUnit);
}

function openMixedSetup(unit) {
  state.selectedUnit = unit;
  setQuestionCount(getSelectedQuestionCount());
  show("mixedSetup");
  updateMixedSetupNote();
}

function getSelectedMixedLevel() {
  const selected = mixedLevelInputs.find(input => input.checked);
  return selected ? Number(selected.value) : 1;
}

function getSelectedMixedOptions() {
  return {
    parentheses: mixedOptionInputs.some(input => input.value === "parentheses" && input.checked),
    powers: mixedOptionInputs.some(input => input.value === "powers" && input.checked)
  };
}

function updateMixedSetupNote() {
  const level = getSelectedMixedLevel();
  const terms = level + 2;
  const options = getSelectedMixedOptions();
  const labels = [];
  if (options.parentheses) labels.push("括弧");
  if (options.powers) labels.push("累乗");
  mixedSetupNote.textContent = `レベル${level} / ${terms}項${labels.length ? ` / ${labels.join("・")}` : ""}`;
}

function startMixedQuiz() {
  state.selectedMixedLevel = getSelectedMixedLevel();
  state.mixedOptions = getSelectedMixedOptions();
  setQuestionCount(getSelectedQuestionCount(mixedQuestionCountInputs), mixedQuestionCountInputs);
  openReady(state.selectedUnit);
}

function openAlgebraSetup(unit) {
  state.selectedUnit = unit;
  setQuestionCount(getSelectedQuestionCount());
  show("algebraSetup");
  updateAlgebraSetupNote();
}

function getSelectedAlgebraLevel() {
  const selected = algebraLevelInputs.find(input => input.checked);
  return selected ? Number(selected.value) : 1;
}

function updateAlgebraSetupNote() {
  const level = getSelectedAlgebraLevel();
  const labels = {
    1: "項が2個",
    2: "項が4つ〜5つ",
    3: "分配法則"
  };
  algebraSetupNote.textContent = `LV${level} / ${labels[level]}`;
}

function startAlgebraQuiz() {
  state.selectedAlgebraLevel = getSelectedAlgebraLevel();
  setQuestionCount(getSelectedQuestionCount(algebraQuestionCountInputs), algebraQuestionCountInputs);
  openReady(state.selectedUnit);
}

function openRadicalSetup(unit) {
  state.selectedUnit = unit;
  setQuestionCount(getSelectedQuestionCount());
  show("radicalSetup");
  updateRadicalStartState();
}

function getSelectedRadicalTypes() {
  return radicalTypeInputs
    .filter(input => input.checked)
    .map(input => input.value);
}

function updateRadicalStartState() {
  const selectedTypes = getSelectedRadicalTypes();
  const hasSelection = selectedTypes.length > 0;
  startRadicalButton.disabled = !hasSelection;
  setupNote.textContent = hasSelection
    ? "複数選ぶと、選んだ種類からランダムに出題します。"
    : "少なくとも1つ選んでください。";
}

function startRadicalQuiz() {
  state.selectedRadicalTypes = getSelectedRadicalTypes();
  setQuestionCount(getSelectedQuestionCount(setupQuestionCountInputs), setupQuestionCountInputs);
  openReady(state.selectedUnit);
}

function getSelectedQuizMode() {
  const selected = quizModeInputs.find(input => input.checked);
  return selected ? selected.value : "practice";
}

// 既存4択を初期設定のまま保持。数値・短い数学式だけ任意の入力モード。
function getSelectedAnswerMode(){return answerModeInputs.find(input=>input.checked)?.value==="number"?"number":"choice";}
function updateReadyAnswerMode(){
  if(readyAnswerModeValue)readyAnswerModeValue.textContent=getSelectedAnswerMode()==="number"?"入力＋4択":"4択";
}
function openReady(unit) {
  updateReadyAnswerMode();
  state.selectedUnit = unit;
  readyUnitValue.textContent = unit.title;
  readyCountValue.textContent = `${state.questionCount}問`;
  readyText.textContent = `${unit.grade}・${unit.title}を${state.questionCount}問解きます。スタートを押すと始まります。`;
  show("ready");
}

function makeRangePlan(count){
  const shuffle=arr=>{let a=[...arr];for(let i=a.length-1;i>0;i--){const j=randomInt(0,i);[a[i],a[j]]=[a[j],a[i]];}return a;};
  const families=['cross-left','cross-right','positive','negative','from-zero','to-zero','symmetric'];
  let buckets=[];
  while(buckets.length<count)buckets.push(...shuffle(families));
  const asks=shuffle(Array.from({length:count},(_,i)=>['range','range','max','min'][i%4]));
  const signs=shuffle(Array.from({length:count},(_,i)=>i%2?1:-1));
  const kinds=shuffle(Array.from({length:count},(_,i)=>i%3===0?'fraction':'integer'));
  return buckets.slice(0,count).map((family,i)=>({family,ask:asks[i],sign:signs[i],coefficient:kinds[i]}));
}
function startQuiz(unit) {
  if(unit.quickType && window.MathQuickHub){window.MathQuickHub.start(unit.quickType,unit.quickGrade,unit.quickAnswerMode);return;}
  if(state.questionCount===5)setQuestionCount(10);
  setQuestionCount(state.questionCount);
  state.selectedUnit = unit;
  state.quizMode = getSelectedQuizMode();
  state.answerMode = getSelectedAnswerMode();
  resetNumberEntry();
  state.questions=[];
  const used=new Set();
  // 10問でも全種類の区間・開く向き・問い方を必ず経験できる。
  const rangePlan=unit.id==="basic-m3-parabola-range"?makeRangePlan(state.questionCount):null;
  for(let i=0;i<state.questionCount;i++){
    let q=buildQuestion(unit,rangePlan?.[i]);
    if(unit.id.startsWith("basic-")){
      for(let a=0;a<35 && used.has(q.text);a++) q=buildQuestion(unit,rangePlan?.[i]);
    }
    state.questions.push(q);used.add(q.text);
  }
  state.index = 0;
  state.correct = 0;
  state.history = [];
  state.locked = false;
  state.missedCurrent = false;
  state.firstWrongChoice=null;
  unitLabel.textContent = `${unit.grade}・${unit.title}`;
  quizTitle.textContent = `${unit.title} ${state.questionCount}問${state.quizMode === "test" ? "テスト" : "チャレンジ"}`;
  show("quiz");
  renderQuestion();
}

function formatQuestionText(value) {
  const raw = String(value);
  const separators = ["：", ":"];
  for (const separator of separators) {
    const index = raw.indexOf(separator);
    if (index > -1) {
      const expression = raw.slice(index + separator.length).trim();
      const fitClass = expression.length > 28 ? "fit-xlong" : expression.length > 20 ? "fit-long" : expression.length > 14 ? "fit-medium" : "";
      return `
        <span class="question-expression ${fitClass}">${formatMath(expression)}</span>
      `;
    }
  }
  const fitClass = raw.length > 28 ? "fit-xlong" : raw.length > 20 ? "fit-long" : raw.length > 14 ? "fit-medium" : "";
  return `<span class="question-expression ${fitClass}">${formatMath(raw)}</span>`;
}

// 数学式のキーパッド。分数は上下の別フィールドで保持し、採点時にだけ括弧付きの式に変換。
function parseNumericAnswer(value){return JuniorMathExpression.parse(value)}
function equivalentNumericAnswer(a,b){return JuniorMathExpression.equivalent(a,b)}
// 同じ値でも、変形を問う問題では指定された形を守る。
function followsRequiredForm(q,value){
  const text=String(q.text||"");
  const normalized=JuniorMathExpression.normalize(value);
  if(text.includes("有理化")){
    // 分数テンプレートは明示的な分子・分母を保持する。
    if(state.numericFraction&&/√/.test(state.numericDenominator||""))return false;
    // 通常入力の÷・分数入力履歴でも分母に根号が残らないか確認。
    if(/\/(?:√|\([^)]*√)/.test(normalized))return false;
  }
  if(text.includes("簡単にすると")||/^計算せよ[:：]\s*√\d+$/.test(text)){
    for(const m of normalized.matchAll(/√(?:\((\d+)\)|(\d+))/g)){
      const n=Number(m[1]||m[2]);if(n<2)return false;
      for(let k=2;k*k<=n;k++)if(n%(k*k)===0)return false;
    }
    if(/√\([^)]*[+*/^−-]/.test(normalized))return false;
    // A single-root reduction must be a simplified short term, not a copied operation.
    if(!/^[-+]?(?:\d+(?:\.\d+)?)?(?:√(?:\(\d+\)|\d+))?$/.test(normalized))return false;
  }
  return true;
}
function numberModeFor(q){
  const answer=String(q.answerText??q.answer??"");
  return state.answerMode==="number" && !q.htmlChoices && answer.length<=48 && !!parseNumericAnswer(answer);
}
function resetNumberEntry(){
  state.numericInput="";state.numericFraction=false;state.numericNumerator="";state.numericDenominator="";state.numericActive="single";
}
function mathEntryLatex(raw){
  if(!raw)return "";
  // Only user-editable symbols can reach the math renderer. Incomplete input is shown verbatim.
  if(!/^[0-9.+−\-×÷()√²³π]+$/.test(raw))return "";
  let text=raw.replace(/−/g,"-").replace(/×/g,"\\times ").replace(/÷/g,"\\div ").replace(/²/g,"^{2}").replace(/³/g,"^{3}").replace(/π/g,"\\pi ");
  text=text.replace(/√\(([^()]*)\)/g,"\\sqrt{$1}").replace(/√(\d+(?:\.\d+)?)/g,"\\sqrt{$1}").replace(/√/g,"\\sqrt{\\square}");
  return renderLatex(text)||"";
}
function numberEntryHTML(q){
  const formula=/[√π]/.test(String(q.text||"")+String(q.answerText??q.answer??""));
  const angleOnly=!!q.geometryType||["angle","polygon"].includes(q.audit?.kind);
  const keys=angleOnly?["7","8","9","⌫","4","5","6","C","1","2","3","0"]:formula?["7","8","9","⌫","C","4","5","6","√","π","1","2","3","+","−","0",".","分数","(",")"]:["7","8","9","⌫","4","5","6","C","1","2","3","−","0",".","分数","±"];
  const keyLabel=k=>k==="分数"?'<span class="key-fraction"><span>□</span><span>□</span></span>':k;
  const aria=k=>({"⌫":"1文字消す","C":"クリア","±":"正負を切り替える","分数":"上下分数","√":"平方根","²":"二乗","³":"三乗","π":"円周率パイ","−":"マイナス","×":"かける","÷":"割る"}[k]||k);
  return `<div class="number-entry" aria-label="数学式入力">
  <p class="number-entry-label">${angleOnly?"角度（°の入力不要）":"答え（単位不要）"}</p>
  <div id="numberSingle" class="math-entry-single"><button type="button" class="math-entry-part" id="mathSingle" data-part="single" aria-label="答えを入力"></button></div>
  <div id="numberFraction" class="math-entry-fraction hidden" aria-label="分数入力">
    <button type="button" class="math-entry-part math-numerator" id="mathNumerator" data-part="num" aria-label="分子を入力"></button>
    <button type="button" class="math-entry-part math-denominator" id="mathDenominator" data-part="den" aria-label="分母を入力"></button>
  </div>
  <div class="number-entry-tools"><span id="mathEntryActive">入力欄</span><button type="button" id="numberToggleFraction" class="number-fraction-toggle">上下分数</button></div>
  <div class="number-keypad enhanced ${angleOnly?"compact-number angle-number":formula?"formula":"compact-number"}">${keys.map(k=>`<button type="button" class="number-key" data-key="${k}" aria-label="${aria(k)}">${keyLabel(k)}</button>`).join("")}
  <button type="button" class="number-submit" id="numberSubmit">決定</button></div>
  <p class="number-entry-note">${formula?"√・πは記号をタップ。分数は上下の欄をタップ。":"数字を入れて決定。分数は上下の欄をタップ。"}</p>
  </div>`;
}
function entryValue(){
  if(!state.numericFraction)return state.numericInput||"";
  const n=state.numericNumerator||"",d=state.numericDenominator||"";
  return n && d ? "("+n+")/("+d+")" : "";
}
function renderEntryPart(part,value,placeholder){
  const node=choiceList.querySelector?.("#"+part);
  if(node){
    node.innerHTML=value?mathEntryLatex(value)||escapeHtml(value):'<span class="entry-placeholder">'+placeholder+'</span>';
    node.classList.toggle("active",state.numericActive===node.dataset.part);
    node.setAttribute("aria-pressed",String(state.numericActive===node.dataset.part));
    node.disabled=state.locked;
  }
}
function syncNumberEntry(){
  const single=choiceList.querySelector?.("#numberSingle");
  if(!single)return;
  const frac=choiceList.querySelector("#numberFraction");
  single.classList.toggle("hidden",state.numericFraction);
  frac?.classList.toggle("hidden",!state.numericFraction);
  renderEntryPart("mathSingle",state.numericInput,"ここに入力");
  renderEntryPart("mathNumerator",state.numericNumerator,"分子");
  renderEntryPart("mathDenominator",state.numericDenominator,"分母");
  const active=choiceList.querySelector("#mathEntryActive");if(active)active.textContent=state.numericFraction?(state.numericActive==="den"?"分母を入力中":"分子を入力中"):"数式を入力中";
  const toggle=choiceList.querySelector("#numberToggleFraction");if(toggle){toggle.textContent=state.numericFraction?"通常入力":"上下分数";toggle.disabled=state.locked;}
  const submit=choiceList.querySelector("#numberSubmit");
  if(submit)submit.disabled=state.locked||!parseNumericAnswer(entryValue());
}
function toggleFraction(){
  if(state.locked)return;
  if(!state.numericFraction){
    state.numericNumerator=state.numericInput;
    state.numericDenominator="";
    state.numericFraction=true;
    state.numericActive=state.numericNumerator?"den":"num";
  }else{
    // Keep data if reverting to normal notation. No slash characters displayed to the student.
    state.numericInput=state.numericDenominator ? "("+state.numericNumerator+")÷("+state.numericDenominator+")" : state.numericNumerator;
    state.numericFraction=false;state.numericActive="single";
  }
  syncNumberEntry();
}
function editNumberEntry(key){
  if(state.locked)return;
  if(key==="分数"||key==="/"){toggleFraction();return}
  if(key==="C"){resetNumberEntry();syncNumberEntry();return}
  const field=state.numericFraction?(state.numericActive==="den"?"numericDenominator":"numericNumerator"):"numericInput";
  let value=state[field]||"";
  if(key==="⌫")value=value.slice(0,-1);
  else if(key==="±")value=value.startsWith("−")||value.startsWith("-")?value.slice(1):"−"+value;
  else if(/^[0-9.+−×÷()√²³π]$/.test(key)&&value.length<48)value+=key;
  state[field]=value;syncNumberEntry();
}
function bindNumberEntry(){
  const single=choiceList.querySelector?.("#numberSingle");if(!single)return;
  choiceList.querySelectorAll(".number-key").forEach(button=>button.addEventListener("click",()=>editNumberEntry(button.dataset.key)));
  choiceList.querySelectorAll(".math-entry-part").forEach(button=>{
    button.addEventListener("click",()=>{if(!state.locked){state.numericActive=button.dataset.part;syncNumberEntry()}});
    button.addEventListener("keydown",event=>{
      const map={"Backspace":"⌫","Delete":"C","*":"×","-":"−","/":"分数"};
      const key=map[event.key]||event.key;
      if(key==="Enter"){event.preventDefault();const submit=choiceList.querySelector("#numberSubmit");if(submit&&!submit.disabled)submit.click();return;}
      if(/^[0-9.+−×÷()√²³π]$/.test(key)||["⌫","C","分数"].includes(key)){event.preventDefault();editNumberEntry(key)}
    });
  });
  choiceList.querySelector("#numberToggleFraction").addEventListener("click",toggleFraction);
  const submit=choiceList.querySelector("#numberSubmit");
  submit.addEventListener("click",()=>{
    if(!parseNumericAnswer(entryValue())||state.locked)return;
    answerQuestion(entryValue(),submit,true);
  });
  syncNumberEntry();
}

function renderQuestion() {
  const q = state.questions[state.index];
  state.locked = false;
  state.graphAdvanceReady = false;
  resetNumberEntry();
  answerStamp.classList.remove("show");
  nextButton.textContent = "次へ";
  nextButton.classList.add("hidden");
  questionText.classList.toggle("compact", !!q.compact);
  const numeric=numberModeFor(q);
  choiceList.classList.toggle("number-mode",numeric);
  choiceList.classList.remove("numeric-retry");
  choiceList.classList.toggle("text-choices", !numeric && !!q.textChoices);
  if(questionInstruction)questionInstruction.textContent=numeric?"答えを入力してください":state.answerMode==="number"?"この問題は4択です":"正しい答えを選んでください";
  questionText.innerHTML = q.html || formatQuestionText(q.text);
  roundBadge.textContent = `${state.index + 1}問目`;
  progressFill.style.width = `${(state.index / state.questionCount) * 100}%`;
  feedback.className = "feedback";
  feedback.textContent = state.quizMode === "test"
    ? "テスト中です。解説は最後にまとめて表示します。"
    : numeric?"答えを入力してください。":state.answerMode==="number"?"この問題は文字式・用語などを選ぶ4択です。":"答えを選んでください。";
  choiceList.innerHTML = numeric?numberEntryHTML(q):q.choices.map(choice => `
    <button class="choice-button" type="button" data-choice="${escapeHtml(choice)}">${q.htmlChoices ? formatSystemChoiceHtml(choice) : formatChoice(choice)}${q.geometryType||["angle","polygon"].includes(q.audit?.kind)?"°":""}</button>
  `).join("");

  bindChoices();
  window.MathQuickHub?.decorateQuestion();
}

function bindChoices() {
  bindNumberEntry();
  choiceList.querySelectorAll(".choice-button").forEach(button => {
    button.addEventListener("click", () => answerQuestion(button.dataset.choice, button));
  });
}

function answerQuestion(choice, button, numeric=false) {
  if (state.locked) return;
  state.locked = true;
  const q = state.questions[state.index];
  const correctAnswer = q.answerText || String(q.answer);
  const equivalent = numeric ? equivalentNumericAnswer(choice,correctAnswer) : choice === correctAnswer;
  const required = !numeric || followsRequiredForm(q,choice);
  const ok = equivalent && required;
  if(numeric){choiceList.querySelectorAll(".number-key, .number-submit, .math-entry-part, .number-fraction-toggle").forEach(control=>control.disabled=true);}
  if (ok && !state.missedCurrent) state.correct += 1;

  if (state.quizMode === "test") {
    choiceList.querySelectorAll(".choice-button").forEach(choiceButton => {
      choiceButton.disabled = true;
    });
    button.classList.add("selected");
    feedback.className = "feedback";
    feedback.textContent = "回答を記録しました。";
    state.history.push({
      text: q.text,
      answer: correctAnswer,
      choice,
      ok,
      retried: false,
      hint: q.hint || "",
      graph:q.graph || null
    });

    scheduleQuizAdvance(420);
    return;
  }

  choiceList.querySelectorAll(".choice-button").forEach(choiceButton => {
    const value = choiceButton.dataset.choice;
    choiceButton.disabled = true;
    if (value === correctAnswer) choiceButton.classList.add("correct");
  });
  if (!ok) button.classList.add("wrong");
  else if(numeric) button.classList.add("correct");

  feedback.className = `feedback ${ok ? "correct" : "wrong"}`;
  const correctHtml = q.htmlChoices ? formatSystemChoiceHtml(correctAnswer) : formatMath(correctAnswer);
  feedback.innerHTML = ok
    ? (state.missedCurrent ? "正解です。次へ進みます。この問題は最初に間違えたので、正解数には入りません。" : "正解です。次へ進みます。")
    : numeric && equivalent && !required
      ? `値は合っていますが、指定された形に直しましょう。答えは ${correctHtml}。${formatMath(q.hint)}`
      : `答えは ${correctHtml}。${formatMath(q.hint)}もう一度、同じ問題に挑戦しましょう。`;
  if(q.graph&&!state.selectedUnit?.quickType){
    if(ok&&state.answerMode!=="number") feedback.innerHTML=state.missedCurrent?"正解です。最初の回答は誤答として記録します。":"正解です。グラフで確認しましょう。";
    else nextButton.textContent="もう一度挑戦";
    feedback.innerHTML += functionGraphHTML(q.graph);
  }
  if (ok) {
    answerStamp.classList.remove("show");
    window.requestAnimationFrame(() => {
      answerStamp.classList.add("show");
    });

    state.history.push({
      text: q.text,
      answer: correctAnswer,
      choice:(state.answerMode==="number"||state.selectedUnit?.quickType)&&state.missedCurrent&&state.firstWrongChoice!==null?state.firstWrongChoice:choice,
      ok: !state.missedCurrent,
      retried: state.missedCurrent,
      hint:q.hint || "",
      graph:q.graph || null
    });

    if(q.graph&&state.answerMode!=="number"&&!state.selectedUnit?.quickType){
      state.graphAdvanceReady=true;
      nextButton.textContent=state.index===state.questionCount-1?"結果を見る":"次の問題へ";
      nextButton.classList.remove("hidden");
    }else scheduleQuizAdvance(650);
    return;
  }

  if(!state.missedCurrent)state.firstWrongChoice=choice;
  state.missedCurrent = true;
  if(numeric)choiceList.classList.add("numeric-retry");
  if(numeric || state.selectedUnit?.quickType)nextButton.textContent="もう一度挑戦";
  nextButton.classList.remove("hidden");
}

function showResult(recordScore = true) {
  const rate = Math.round((state.correct / state.questionCount) * 100);
  const score = rate;
  const isTestMode = state.quizMode === "test";
  correctValue.textContent = `${state.questionCount}問中${state.correct}問`;
  rateValue.textContent = `${rate}%`;
  scoreValue.textContent = score;
  resultTitle.textContent = `${state.selectedUnit.title} の${isTestMode ? "テスト結果" : "結果"}`;
  resultMessage.textContent = rate >= 80
    ? "かなり良いです。この単元は次のレベルへ進めそうです。"
    : rate >= 50
      ? "あと少しです。間違えた問題を見直しましょう。"
      : "この単元の基本のルールをゆっくり確認しましょう。";

  const quickSaved=recordScore && state.selectedUnit?.quickType ? window.MathQuickHub?.saveRecords() : undefined;
  if (recordScore && state.selectedUnit.id.startsWith("basic-")) {
    saveBasicHistory({date:new Date().toISOString(),unit:state.selectedUnit.title,grade:state.selectedUnit.grade,mode:state.quizMode,correct:state.correct,total:state.questionCount,rate,answers:state.history});
  }
  if (isTestMode && recordScore) {
    saveTestScore({
      date: new Date().toLocaleString("ja-JP", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" }),
      unit: state.selectedUnit.title,
      correct: state.correct,
      total: state.questionCount,
      rate
    });
  }

  historyList.innerHTML = state.history.map(item => {
    const mark = item.ok ? "○" : "×";
    const className = item.ok ? "ok" : "ng";
    const retryLabel = item.retried ? "（やり直し正解）" : "";
    const explanation = (isTestMode || item.graph) && item.hint
      ? `<br><span class="history-explanation">解説：${formatMath(item.hint)}</span>`
      : "";
    return `<li class="${className}">${mark} ${formatMath(item.text)} = ${formatMath(item.answer)}　${(state.answerMode==="number"||state.selectedUnit?.quickType)?(item.retried?"最初の解答":"解答"):"選択"}：${formatMath(item.choice)}${retryLabel}${explanation}${item.graph?'<details class="history-graph"><summary>グラフで解説を見る</summary>'+functionGraphHTML(item.graph)+'</details>':""}</li>`;
  }).join("");

  renderTestScores();
  if (state.selectedUnit.id.startsWith("basic-")) {
    try { const v=JSON.parse(localStorage.getItem(BASIC_HISTORY_KEY)||"[]").filter(r=>r.unit===state.selectedUnit.title).slice(0,5);
      const extra=document.createElement("li");extra.className="basic-history-summary";extra.textContent="この小単元の直近："+v.map(r=>r.correct+"/"+r.total+"問（"+(r.mode==="test"?"テスト":"練習")+"）").join(" ／ "); historyList.prepend(extra);
    } catch(_){}
  }
  window.MathQuickHub?.decorateResult(quickSaved);
  show("result");
}

retryButton.addEventListener("click", () => {
  const resultRoute = latestRoute();
  stashCurrentRoute();
  const previous = routes.get(resultRoute.key);
  startQuiz(state.selectedUnit);
  routes.set(resultRoute.key, previous);
});
homeButton.addEventListener("click", showSelectedUnitList);
backHomeButton.addEventListener("click", showSelectedUnitList);
backGradeButton.addEventListener("click", () => goToEarlierView(latestRoute()?.view==="topic"?"unit":"home"));
readyBackButton.addEventListener("click", showSelectedUnitList);
readyHomeButton.addEventListener("click", showSelectedUnitList);
readyStartButton.addEventListener("click", () => startQuiz(state.selectedUnit));
answerModeInputs.forEach(input=>input.addEventListener("change",updateReadyAnswerMode));
nextButton.addEventListener("click", () => {
  if(state.graphAdvanceReady){state.graphAdvanceReady=false;nextButton.classList.add("hidden");scheduleQuizAdvance(0);return;}
  if(state.index >= state.questionCount)showResult(false);else renderQuestion();
});
linearSetupBackButton.addEventListener("click", () => goToEarlierView("topic"));
startLinearButton.addEventListener("click", startLinearQuiz);
mixedSetupBackButton.addEventListener("click", () => goToEarlierView("topic"));
startMixedButton.addEventListener("click", startMixedQuiz);
algebraSetupBackButton.addEventListener("click", () => goToEarlierView("topic"));
startAlgebraButton.addEventListener("click", startAlgebraQuiz);
setupBackButton.addEventListener("click", () => goToEarlierView("topic"));
startRadicalButton.addEventListener("click", startRadicalQuiz);
linearTypeInputs.forEach(input => {
  input.addEventListener("change", updateLinearStartState);
});
mixedLevelInputs.forEach(input => {
  input.addEventListener("change", updateMixedSetupNote);
});
algebraLevelInputs.forEach(input => {
  input.addEventListener("change", updateAlgebraSetupNote);
});
mixedOptionInputs.forEach(input => {
  input.addEventListener("change", updateMixedSetupNote);
});
radicalTypeInputs.forEach(input => {
  input.addEventListener("change", updateRadicalStartState);
});
questionCountInputs.forEach(input => {
  input.addEventListener("change", () => setQuestionCount(getSelectedQuestionCount(), questionCountInputs));
});
linearQuestionCountInputs.forEach(input => {
  input.addEventListener("change", () => setQuestionCount(getSelectedQuestionCount(linearQuestionCountInputs), linearQuestionCountInputs));
});
mixedQuestionCountInputs.forEach(input => {
  input.addEventListener("change", () => setQuestionCount(getSelectedQuestionCount(mixedQuestionCountInputs), mixedQuestionCountInputs));
});
algebraQuestionCountInputs.forEach(input => {
  input.addEventListener("change", () => setQuestionCount(getSelectedQuestionCount(algebraQuestionCountInputs), algebraQuestionCountInputs));
});
setupQuestionCountInputs.forEach(input => {
  input.addEventListener("change", () => setQuestionCount(getSelectedQuestionCount(setupQuestionCountInputs), setupQuestionCountInputs));
});

renderHome();
setQuestionCount(10);
const initialJourney = window.history.state?.[historyKey];
if (validJourney(initialJourney)) {
  journey = initialJourney;
  restoreRoute(latestRoute());
} else {
  show("home");
}

