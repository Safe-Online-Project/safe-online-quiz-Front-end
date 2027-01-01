const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateScore, publicQuestion } = require('../domain/scoring');

test('scores mixed quiz responses using question points', () => {
  const questions = [
    { id: 'one', question_type: 'multiple_choice', points: 2, question_data: { options: [{ text: 'A', isCorrect: true }, { text: 'B', isCorrect: false }] } },
    { id: 'two', question_type: 'short_answer', points: 3, question_data: { acceptedAnswers: ['Safe Quiz'] } }
  ];

  assert.deepEqual(calculateScore(questions, { one: 0, two: 'safe quiz' }), { score: 5, maximum: 5 });
  assert.deepEqual(calculateScore(questions, { one: 1, two: '' }), { score: 0, maximum: 5 });
});

test('student-facing multiple-choice questions do not expose correct answers', () => {
  const result = publicQuestion({
    id: 'question-1',
    question_type: 'multiple_choice',
    prompt: 'Choose one',
    points: 1,
    position: 1,
    question_data: { options: [{ text: 'Correct', isCorrect: true }, { text: 'Wrong', isCorrect: false }] }
  });

  assert.deepEqual(result.data.options, [{ text: 'Correct' }, { text: 'Wrong' }]);
  assert.equal(JSON.stringify(result).includes('isCorrect'), false);
});

test('scores multiple-select and matching answers only when every pair is correct', () => {
  const questions = [
    { id: 'select', question_type: 'multiple_select', points: 2, question_data: { options: [{ text: 'A', isCorrect: true }, { text: 'B', isCorrect: false }, { text: 'C', isCorrect: true }] } },
    { id: 'match', question_type: 'matching', points: 2, question_data: { pairs: [{ left: 'one', right: '1' }, { left: 'two', right: '2' }] } }
  ];

  assert.deepEqual(calculateScore(questions, { select: [0, 2], match: { 0: '1', 1: '2' } }), { score: 4, maximum: 4 });
  assert.deepEqual(calculateScore(questions, { select: [0], match: { 0: '2', 1: '1' } }), { score: 0, maximum: 4 });
});

test('student-facing matching questions shuffle right options without changing the correct mapping', () => {
  const question = {
    id: 'match-question',
    question_type: 'matching',
    prompt: 'Match each item',
    points: 2,
    position: 1,
    question_data: {
      pairs: [
        { left: 'Sun', right: 'Star' },
        { left: 'Earth', right: 'Planet' },
        { left: 'Moon', right: 'Satellite' }
      ]
    }
  };
  const publicVersion = publicQuestion(question);
  assert.deepEqual(publicVersion.data.leftItems, ['Sun', 'Earth', 'Moon']);
  assert.deepEqual([...publicVersion.data.rightOptions].sort(), ['Planet', 'Satellite', 'Star'].sort());
  assert.equal(Object.hasOwn(publicVersion.data, 'pairs'), false);

  // Simulate choosing the correct displayed option for every left-side item.
  const selected = Object.fromEntries(question.question_data.pairs.map((pair, index) => [
    index,
    publicVersion.data.rightOptions.indexOf(pair.right)
  ]));
  const submitted = Object.fromEntries(Object.entries(selected).map(([index, optionIndex]) => [
    index,
    publicVersion.data.rightOptions[optionIndex]
  ]));
  assert.deepEqual(calculateScore([question], { [question.id]: submitted }), { score: 2, maximum: 2 });
});

test('short-answer scoring ignores repeated whitespace and letter casing', () => {
  const questions = [{
    id: 'answer',
    question_type: 'short_answer',
    points: 1,
    question_data: { acceptedAnswers: ['Safe   Online Quiz'] }
  }];
  assert.deepEqual(calculateScore(questions, { answer: '  safe online   quiz  ' }), { score: 1, maximum: 1 });
});


test('an unanswered true/false question cannot receive credit when true is correct', () => {
  const questions = [{
    id: 'truth',
    question_type: 'true_false',
    points: 1,
    question_data: { correctValue: true }
  }];
  assert.deepEqual(calculateScore(questions, { truth: null }), { score: 0, maximum: 1 });
});

test('scores ordering and image/audio multiple-choice questions, while essays await teacher grading', () => {
  const questions = [
    { id: 'ordering', question_type: 'ordering', points: 2, question_data: { items: ['Plan', 'Build', 'Test'] } },
    { id: 'image', question_type: 'image_based', points: 1, question_data: { options: [{ text: 'Correct image answer', isCorrect: true }, { text: 'Wrong', isCorrect: false }] } },
    { id: 'audio', question_type: 'audio_based', points: 1, question_data: { options: [{ text: 'Wrong', isCorrect: false }, { text: 'Correct audio answer', isCorrect: true }] } },
    { id: 'essay', question_type: 'essay', points: 5, question_data: { maxLength: 5000 } }
  ];
  assert.deepEqual(calculateScore(questions, {
    ordering: ['Plan', 'Build', 'Test'], image: 0, audio: 1, essay: 'A considered response.'
  }), { score: 4, maximum: 9 });
  assert.deepEqual(calculateScore(questions, {
    ordering: ['Build', 'Plan', 'Test'], image: 1, audio: 0, essay: 'A considered response.'
  }), { score: 0, maximum: 9 });
});

test('image and audio question public data do not reveal answer correctness', () => {
  for (const type of ['image_based', 'audio_based']) {
    const result = publicQuestion({
      id: `${type}-1`, question_type: type, prompt: 'Identify the media', points: 1, position: 1,
      question_data: { mediaUrl: '/media/sample', options: [{ text: 'A', isCorrect: true }, { text: 'B', isCorrect: false }] }
    });
    assert.equal(result.data.mediaUrl, '/media/sample');
    assert.equal(JSON.stringify(result).includes('isCorrect'), false);
  }
});
