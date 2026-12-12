(function () {
  'use strict';

  var dialog = document.getElementById('tryDemoDialog');
  var stepperEl = document.getElementById('tdStepper');
  var bodyEl = document.getElementById('tdBody');
  var closeBtn = document.getElementById('tdCloseBtn');
  var resetBtn = document.getElementById('tdResetBtn');
  if (!dialog || !stepperEl || !bodyEl) return;

  var MAX_DEMO_SHEETS = 5;

  var STEP_LABELS = [
    'Question paper',
    'Answer sheet key',
    'Rubric & confirm',
    'Student sheets',
    'AI check & verify'
  ];

  var STOPWORDS = {
    the: 1, is: 1, are: 1, a: 1, an: 1, of: 1, to: 1, in: 1, on: 1, for: 1,
    and: 1, or: 1, with: 1, by: 1, as: 1, that: 1, this: 1, it: 1, from: 1,
    be: 1, its: 1, state: 1, define: 1, explain: 1, derive: 1, what: 1, how: 1,
    when: 1, which: 1, give: 1, example: 1, body: 1, object: 1
  };

  function createSamplePaper() {
    return [
      {
        id: 'q1',
        text: "State Newton's second law of motion and write its mathematical expression.",
        type: 'Definition & Formula',
        marks: 2
      },
      {
        id: 'q2',
        text: 'Define linear momentum and write its SI unit.',
        type: 'Short answer',
        marks: 2
      },
      {
        id: 'q3',
        text: 'What is the SI unit of work? Define 1 joule of work.',
        type: 'Short answer',
        marks: 2
      },
      {
        id: 'q4',
        text: 'Explain inertia with one everyday example.',
        type: 'Concept & Example',
        marks: 3
      },
      {
        id: 'q5',
        text: 'Derive F = ma starting from rate of change of momentum.',
        type: 'Derivation / Working',
        marks: 5
      }
    ];
  }

  function createSampleModelAnswers() {
    return {
      q1: 'The rate of change of momentum of an object is directly proportional to the applied unbalanced force and takes place in the direction of force. Mathematical form: F = ma.',
      q2: 'Linear momentum is the product of mass and velocity of a body (p = mv). Its SI unit is kg m/s.',
      q3: 'The SI unit of work is the joule (J). 1 joule is the work done when a force of 1 N displaces an object by 1 m in the direction of force.',
      q4: 'Inertia is the natural tendency of an object to resist a change in its state of rest or uniform motion. Example: passengers lean forward when a moving bus stops suddenly.',
      q5: 'Initial momentum p1 = mu and final momentum p2 = mv. Change in momentum = m(v - u). Rate of change = m(v - u)/t = ma. Since F is proportional to rate of change of momentum, F = kma; with k = 1, F = ma.'
    };
  }

  function createSampleStudents() {
    return [
      {
        id: 'stu-1',
        mode: 'bulk',
        name: 'Priya Sharma',
        roll: '01',
        section: 'X-A',
        fileName: 'batch_scan_roll_01.pdf',
        fileSize: '2.4 MB',
        qrMatched: true,
        answers: {
          q1: 'Rate of change of momentum is directly proportional to the applied unbalanced force, in the direction of force. F = ma.',
          q2: 'Momentum is product of mass and velocity, p = mv. SI unit is kg m/s.',
          q3: 'SI unit is joule (J). 1 joule is work done by 1 N force moving a body by 1 m along force.',
          q4: 'Inertia is the tendency of an object to oppose any change in its state of rest or motion. Passengers jerk forward when a bus brakes.',
          q5: 'p1 = mu, p2 = mv. Change = m(v - u). Rate = m(v - u)/t = ma. Therefore F proportional to ma, F = kma, k = 1 so F = ma.'
        }
      },
      {
        id: 'stu-2',
        mode: 'bulk',
        name: 'Aarav Sharma',
        roll: '02',
        section: 'X-A',
        fileName: 'batch_scan_roll_02.pdf',
        fileSize: '2.1 MB',
        qrMatched: true,
        answers: {
          q1: 'Force equals mass times acceleration (F = ma).',
          q2: 'Product of mass and velocity, p = mv. Unit is newton.',
          q3: 'Unit of work is joule.',
          q4: 'Inertia keeps a body at rest unless pushed. Example: coin drops into glass when card is flicked.',
          q5: 'Change in momentum is mv - mu. Dividing by t gives m(v - u)/t = ma, so F = ma.'
        }
      },
      {
        id: 'stu-3',
        mode: 'bulk',
        name: 'Meera Joshi',
        roll: '03',
        section: 'X-A',
        fileName: 'batch_scan_roll_03.pdf',
        fileSize: '2.6 MB',
        qrMatched: true,
        answers: {
          q1: 'Rate of change of momentum is proportional to applied force. F = ma.',
          q2: 'Momentum p = mv, SI unit is kg m/s.',
          q3: 'Joule (J). Work done when 1 N force causes 1 m displacement.',
          q4: 'Objects resist change in rest or uniform motion. When a carpet is beaten, dust falls out due to inertia.',
          q5: 'F = ma because force accelerates mass.'
        }
      },
      {
        id: 'stu-4',
        mode: 'bulk',
        name: 'Rohit Patel',
        roll: '04',
        section: 'X-A',
        fileName: 'batch_scan_roll_04.pdf',
        fileSize: '1.9 MB',
        qrMatched: true,
        answers: {
          q1: 'Every action has an equal and opposite reaction.',
          q2: 'Momentum = mass x velocity. SI unit kg m/s.',
          q3: 'SI unit is watt.',
          q4: 'Inertia is resistance to change in state of motion, e.g. passengers fall backward when bus starts.',
          q5: 'p1 = mu, p2 = mv, change = m(v - u), rate = m(v - u)/t = ma, F = kma = ma.'
        }
      }
    ];
  }

  function initialState() {
    return {
      step: 0,
      maxUnlocked: 0,
      paperMode: 'create', // 'create' | 'upload'
      examTitle: 'Physics Mid-Term · Class X',
      boardSubject: 'CBSE · Physics',
      paperFile: null, // { name, size, type, url, text, isSample }
      questions: createSamplePaper(),

      keyMode: 'create', // 'create' | 'upload'
      keyFile: null,
      modelAnswers: createSampleModelAnswers(),

      rubric: {}, // qId -> { criteria: [{ id, text, marks }], partialCredit: true }
      rubricGenerated: false,
      rubricConfirmed: false,
      rubricGenerating: false,

      uploadOption: 'bulk', // 'bulk' | 'individual'
      studentQueue: [],
      queueLimitMsg: '',
      indDraft: {
        name: 'Ananya Reddy',
        roll: '05',
        section: 'X-A',
        inputMode: 'type', // 'type' | 'file'
        file: null,
        answers: {}
      },

      evaluating: false,
      evalProgress: 0,
      evaluations: [], // [{ studentId, name, roll, section, mode, file, items: [...], approved, activeView }]
      activeStudentIdx: 0,
      reviewFilter: 'all', // 'all' | 'flagged'
      objectUrls: []
    };
  }

  var state = initialState();

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatBytes(bytes) {
    if (!bytes && bytes !== 0) return '';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  function totalPaperMarks() {
    return state.questions.reduce(function (sum, q) {
      return sum + (Number(q.marks) || 0);
    }, 0);
  }

  function roundHalf(n) {
    return Math.round(n * 2) / 2;
  }

  function tokenize(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[^a-z0-9=+\-*/().\s]/g, ' ')
      .split(/\s+/)
      .filter(function (w) {
        return w.length > 1 && !STOPWORDS[w];
      });
  }

  function buildCriteriaForQuestion(q, modelText) {
    var max = Math.max(0.5, Number(q.marks) || 1);
    var cleaned = String(modelText || '').trim();
    var parts = cleaned
      ? cleaned
          .split(/(?<=[.;])\s+|\s+and\s+(?=[A-Z0-9])/g)
          .map(function (s) { return s.replace(/[.;]+$/, '').trim(); })
          .filter(function (s) { return s.length > 4; })
      : [];

    if (parts.length === 0) {
      if (max <= 1) {
        parts = ['Correct core answer / value for: ' + q.text.slice(0, 60)];
      } else if (max <= 2) {
        parts = ['States core definition or formula accurately', 'Includes correct unit, condition, or supporting detail'];
      } else {
        parts = [
          'Identifies core physical principle / starting relation',
          'Shows clear step-by-step derivation or explanation',
          'Arrives at final expression / example with correct units'
        ];
      }
    }

    // Cap at 4 criteria so each criterion stays readable and meaningful
    if (parts.length > 4) {
      parts = parts.slice(0, 3).concat([parts.slice(3).join('; ')]);
    }
    if (parts.length === 1 && max >= 2) {
      parts = [parts[0], 'Supporting explanation, formula, or unit'];
    }

    // Distribute max marks in 0.5 increments so sum === max exactly
    var count = parts.length;
    var raw = max / count;
    var marksArr = [];
    var assigned = 0;
    for (var i = 0; i < count; i++) {
      if (i === count - 1) {
        marksArr.push(roundHalf(Math.max(0.5, max - assigned)));
      } else {
        var m = Math.max(0.5, Math.floor(raw * 2) / 2);
        if (assigned + m >= max) m = 0.5;
        marksArr.push(m);
        assigned += m;
      }
    }

    // Rebalance if rounding overshot
    var sum = marksArr.reduce(function (a, b) { return a + b; }, 0);
    if (Math.abs(sum - max) > 0.01) {
      marksArr[marksArr.length - 1] = roundHalf(Math.max(0.5, marksArr[marksArr.length - 1] + (max - sum)));
    }

    return parts.map(function (p, idx) {
      return {
        id: q.id + '-c' + (idx + 1) + '-' + Math.random().toString(36).slice(2, 6),
        text: p,
        marks: marksArr[idx]
      };
    });
  }

  function ensureRubricDraft(forceRebuild) {
    var next = {};
    state.questions.forEach(function (q) {
      var existing = state.rubric[q.id];
      if (!forceRebuild && existing && existing.criteria && existing.criteria.length) {
        next[q.id] = existing;
      } else {
        next[q.id] = {
          criteria: buildCriteriaForQuestion(q, state.modelAnswers[q.id] || ''),
          partialCredit: true
        };
      }
    });
    state.rubric = next;
  }

  function rubricSum(qId) {
    var r = state.rubric[qId];
    if (!r) return 0;
    return roundHalf(r.criteria.reduce(function (s, c) { return s + (Number(c.marks) || 0); }, 0));
  }

  function allRubricsBalanced() {
    return state.questions.length > 0 && state.questions.every(function (q) {
      return Math.abs(rubricSum(q.id) - (Number(q.marks) || 0)) < 0.01;
    });
  }

  function parseQuestionsFromText(text) {
    var lines = String(text || '')
      .split(/\r?\n/)
      .map(function (l) { return l.trim(); })
      .filter(Boolean);
    var parsed = [];
    lines.forEach(function (line, idx) {
      if (parsed.length >= 12) return;
      var cleaned = line.replace(/^(Q\s*\d+|Question\s*\d+|\d+[.)\]])\s*[:\-]?\s*/i, '').trim();
      if (cleaned.length < 6) return;
      var marksMatch = cleaned.match(/[\[(](\d+)\s*(?:marks?|m)[\])]/i);
      var marks = marksMatch ? Math.min(20, Math.max(1, parseInt(marksMatch[1], 10))) : 2;
      cleaned = cleaned.replace(/[\[(]\d+\s*(?:marks?|m)[\])]/i, '').trim();
      parsed.push({
        id: 'q' + (idx + 1) + '-' + Date.now().toString(36).slice(-3),
        text: cleaned,
        type: 'Short answer',
        marks: marks
      });
    });
    return parsed;
  }

  function parseAnswersFromText(text) {
    var lines = String(text || '')
      .split(/\r?\n/)
      .map(function (l) { return l.trim(); })
      .filter(Boolean);
    var out = {};
    state.questions.forEach(function (q, i) {
      if (lines[i]) {
        out[q.id] = lines[i].replace(/^(Ans\s*\d+|Q\s*\d+|A\s*\d+|\d+[.)\]])\s*[:\-]?\s*/i, '').trim();
      }
    });
    return out;
  }

  function readUploadedFile(file, cb) {
    var url = URL.createObjectURL(file);
    state.objectUrls.push(url);
    var info = {
      name: file.name,
      size: formatBytes(file.size),
      type: file.type || '',
      url: url,
      text: '',
      isSample: false
    };
    if (file.type.indexOf('text') === 0 || /\.(txt|md|csv)$/i.test(file.name)) {
      var reader = new FileReader();
      reader.onload = function () {
        info.text = String(reader.result || '');
        cb(info);
      };
      reader.readAsText(file);
    } else {
      cb(info);
    }
  }

  function evaluateStudentSheet(student) {
    var items = state.questions.map(function (q, idx) {
      var r = state.rubric[q.id] || { criteria: buildCriteriaForQuestion(q, state.modelAnswers[q.id]), partialCredit: true };
      var maxMarks = Number(q.marks) || 0;
      var ansText = (student.answers && student.answers[q.id]) ? String(student.answers[q.id]).trim() : '';
      var hasText = ansText.length > 0;

      var critResults = [];
      var earned = 0;
      var confidence = 96;

      if (hasText) {
        var ansTokens = tokenize(ansText);
        var ansLower = ansText.toLowerCase();

        r.criteria.forEach(function (c) {
          var cTokens = tokenize(c.text);
          var hits = 0;
          cTokens.forEach(function (tok) {
            if (ansLower.indexOf(tok) !== -1 || ansTokens.indexOf(tok) !== -1) hits++;
          });
          var ratio = cTokens.length ? hits / cTokens.length : 0;
          var status = 'miss';
          var got = 0;
          if (ratio >= 0.45) {
            status = 'met';
            got = Number(c.marks) || 0;
          } else if (ratio >= 0.22 && r.partialCredit && (Number(c.marks) || 0) >= 1) {
            status = 'partial';
            got = roundHalf((Number(c.marks) || 0) * 0.5);
          }
          earned += got;
          critResults.push({ text: c.text, max: Number(c.marks) || 0, got: got, status: status });
        });

        earned = Math.min(maxMarks, roundHalf(earned));
        var metCount = critResults.filter(function (x) { return x.status === 'met'; }).length;
        var missCount = critResults.filter(function (x) { return x.status === 'miss'; }).length;
        if (missCount > 0 && metCount > 0) confidence = 82;
        else if (earned === 0) confidence = 78;
      } else {
        // Uploaded PDF/image scan without OCR text: generate deterministic rubric-aligned draft
        var seed = (student.name.length + idx * 3) % 4;
        r.criteria.forEach(function (c, cIdx) {
          var status = (seed === 0 || (seed === 1 && cIdx === 0)) ? 'met' : (seed === 2 && cIdx === 0 ? 'partial' : 'met');
          if (seed === 3 && cIdx === r.criteria.length - 1) status = 'miss';
          var got = status === 'met' ? (Number(c.marks) || 0) : (status === 'partial' ? roundHalf((Number(c.marks) || 0) * 0.5) : 0);
          earned += got;
          critResults.push({ text: c.text, max: Number(c.marks) || 0, got: got, status: status });
        });
        earned = Math.min(maxMarks, roundHalf(earned));
        confidence = 81;
      }

      var missed = critResults.filter(function (x) { return x.status !== 'met'; });
      var feedback = '';
      if (earned >= maxMarks) {
        feedback = 'All ' + critResults.length + ' rubric criteria satisfied.';
      } else if (earned > 0) {
        feedback = 'Partial credit: missing "' + (missed[0] ? missed[0].text.slice(0, 56) : 'complete step') + '".';
      } else {
        feedback = 'Does not match confirmed rubric criteria. Teacher verification needed.';
      }

      var flagged = earned < maxMarks || confidence < 88 || !hasText;
      return {
        qId: q.id,
        qNum: idx + 1,
        qText: q.text,
        maxMarks: maxMarks,
        studentAnswer: hasText ? ansText : '[Handwritten response detected on uploaded sheet ' + (student.fileName || '') + ']',
        hasTypedText: hasText,
        criteria: critResults,
        aiMarks: earned,
        teacherMarks: earned,
        confidence: confidence,
        flagged: flagged,
        adjusted: false,
        feedback: feedback
      };
    });

    return {
      studentId: student.id,
      name: student.name,
      roll: student.roll,
      section: student.section || 'X-A',
      mode: student.mode,
      file: student.file || null,
      fileName: student.fileName || (student.file && student.file.name) || '',
      items: items,
      approved: false,
      activeView: 'annotated'
    };
  }

  function studentTotal(ev) {
    return roundHalf(ev.items.reduce(function (s, it) { return s + (Number(it.teacherMarks) || 0); }, 0));
  }

  function renderStepper() {
    stepperEl.innerHTML = STEP_LABELS.map(function (label, i) {
      var isActive = i === state.step;
      var isDone = i < state.step || (i === 2 && state.rubricConfirmed) || (i === 4 && state.evaluations.length && state.evaluations.every(function (e) { return e.approved; }));
      var disabled = i > state.maxUnlocked;
      var cls = 'td-step' + (isActive ? ' is-active' : '') + (isDone && !isActive ? ' is-done' : '');
      return '<button type="button" class="' + cls + '" data-go-step="' + i + '"' + (disabled ? ' disabled' : '') + '>' +
        '<span class="td-step-num">' + (isDone && !isActive ? '&#10003;' : (i + 1)) + '</span>' +
        '<span>' + esc(label) + '</span>' +
      '</button>';
    }).join('');
  }

  function renderFilePreview(file) {
    if (!file) return '';
    var inner = '';
    if (file.isSample) {
      inner = '<pre>' + esc(file.text) + '</pre>';
    } else if (file.type && file.type.indexOf('image/') === 0) {
      inner = '<img src="' + esc(file.url) + '" alt="Uploaded document preview">';
    } else if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) {
      inner = '<iframe src="' + esc(file.url) + '" title="Uploaded PDF preview"></iframe>';
    } else if (file.text) {
      inner = '<pre>' + esc(file.text.slice(0, 2400)) + '</pre>';
    } else {
      inner = '<pre>Uploaded file ready: ' + esc(file.name) + ' (' + esc(file.size) + ')</pre>';
    }

    return '<div class="td-file-preview">' +
      '<div class="td-file-head">' +
        '<div class="td-file-meta"><span class="td-pill is-teal">Uploaded</span><b>' + esc(file.name) + '</b><small>' + esc(file.size) + '</small></div>' +
        '<button type="button" class="td-reset" data-clear-file>Remove file</button>' +
      '</div>' +
      '<div class="td-file-frame">' + inner + '</div>' +
    '</div>';
  }

  function renderStep1() {
    var total = totalPaperMarks();
    var uploadBlock = '';
    if (state.paperMode === 'upload') {
      uploadBlock =
        '<label class="td-drop" id="paperDrop">' +
          '<input type="file" id="paperFileInput" accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.md" hidden>' +
          '<div class="td-drop-left">' +
            '<span class="hu-ico"><svg viewBox="0 0 20 20"><path d="M10 13V4M6.5 7.5L10 4l3.5 3.5M4 13.5v2.5h12v-2.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
            '<span><b>Drop your question paper here or browse</b><small>PDF, PNG, JPG, or TXT &middot; questions are extracted into the editor below</small></span>' +
          '</div>' +
          '<button type="button" class="td-btn-sm" id="loadSamplePaperFileBtn">Load sample physics_midterm_2026.pdf</button>' +
        '</label>' +
        renderFilePreview(state.paperFile);
    }

    var qCards = state.questions.map(function (q, i) {
      return '<li class="td-q-card" data-qid="' + esc(q.id) + '">' +
        '<span class="td-q-num">Q' + (i + 1) + '</span>' +
        '<input class="td-input" type="text" data-q-field="text" value="' + esc(q.text) + '" placeholder="Enter question prompt">' +
        '<select class="td-select" data-q-field="type">' +
          ['Definition & Formula', 'Short answer', 'Concept & Example', 'Derivation / Working', 'Numerical'].map(function (t) {
            return '<option' + (q.type === t ? ' selected' : '') + '>' + esc(t) + '</option>';
          }).join('') +
        '</select>' +
        '<div class="td-marks-wrap"><input class="td-input" type="number" min="0.5" max="50" step="0.5" data-q-field="marks" value="' + esc(q.marks) + '"><span>m</span></div>' +
        '<button type="button" class="td-icon-btn" data-remove-q="' + esc(q.id) + '" aria-label="Remove question">&times;</button>' +
      '</li>';
    }).join('');

    return '' +
      '<div class="td-head">' +
        '<div>' +
          '<span class="td-eyebrow"><i></i>Step 1 of 5 &middot; Question paper</span>' +
          '<h3>Create or upload your question paper</h3>' +
          '<p>Author questions directly or upload a question paper file. Total marks update automatically.</p>' +
        '</div>' +
        '<div class="td-seg" role="tablist" aria-label="Question paper mode">' +
          '<button type="button" class="' + (state.paperMode === 'create' ? 'is-on' : '') + '" data-paper-mode="create">Create question paper</button>' +
          '<button type="button" class="' + (state.paperMode === 'upload' ? 'is-on' : '') + '" data-paper-mode="upload">Upload question paper</button>' +
        '</div>' +
      '</div>' +

      '<div class="td-meta">' +
        '<div class="td-field"><label for="tdExamTitle">Exam title</label><input class="td-input" id="tdExamTitle" type="text" value="' + esc(state.examTitle) + '"></div>' +
        '<div class="td-field"><label for="tdBoardSubject">Board &amp; subject</label><input class="td-input" id="tdBoardSubject" type="text" value="' + esc(state.boardSubject) + '"></div>' +
        '<div class="td-stat-box"><small>Total marks</small><b>' + total + ' marks</b></div>' +
      '</div>' +

      uploadBlock +

      '<div class="td-toolbar">' +
        '<span class="td-pill">' + state.questions.length + ' questions configured</span>' +
        '<div class="td-toolbar-group">' +
          '<button type="button" class="td-btn-sm" id="resetSamplePaperBtn">Load sample CBSE paper</button>' +
          '<button type="button" class="td-btn-sm is-dark" id="addQuestionBtn">+ Add question</button>' +
        '</div>' +
      '</div>' +

      '<ol class="td-list">' + qCards + '</ol>' +

      '<div class="td-foot">' +
        '<span class="td-pill is-teal">Next: pair each question with a model answer key</span>' +
        '<div class="td-foot-right">' +
          '<button type="button" class="btn btn-teal" id="toStep2Btn"><span class="btn-label">Next: Answer sheet key</span><span class="btn-arrow" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M4 10h12M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button>' +
        '</div>' +
      '</div>';
  }

  function renderStep2() {
    var uploadBlock = '';
    if (state.keyMode === 'upload') {
      uploadBlock =
        '<label class="td-drop" id="keyDrop">' +
          '<input type="file" id="keyFileInput" accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.md" hidden>' +
          '<div class="td-drop-left">' +
            '<span class="hu-ico"><svg viewBox="0 0 20 20"><path d="M10 13V4M6.5 7.5L10 4l3.5 3.5M4 13.5v2.5h12v-2.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
            '<span><b>Drop your teacher answer sheet / key here</b><small>PDF, image, or TXT &middot; mapped to Q1&ndash;Q' + state.questions.length + ' below</small></span>' +
          '</div>' +
          '<button type="button" class="td-btn-sm" id="loadSampleKeyFileBtn">Load sample model_answers_key.pdf</button>' +
        '</label>' +
        renderFilePreview(state.keyFile);
    }

    var cards = state.questions.map(function (q, i) {
      var ans = state.modelAnswers[q.id] || '';
      return '<div class="td-panel-card" data-key-qid="' + esc(q.id) + '">' +
        '<div class="td-panel-top">' +
          '<div class="td-q-title"><span class="td-q-num">Q' + (i + 1) + '</span><b>' + esc(q.text) + '</b></div>' +
          '<span class="td-pill">' + esc(q.marks) + ' marks</span>' +
        '</div>' +
        '<textarea class="td-textarea" data-key-input="' + esc(q.id) + '" placeholder="Write the expected model answer or key marking points for Q' + (i + 1) + '...">' + esc(ans) + '</textarea>' +
      '</div>';
    }).join('');

    return '' +
      '<div class="td-head">' +
        '<div>' +
          '<span class="td-eyebrow"><i></i>Step 2 of 5 &middot; Model answer sheet</span>' +
          '<h3>Create or upload reference answer sheet</h3>' +
          '<p>Marker.ai reads your question paper and reference answers together to draft a question-wise rubric.</p>' +
        '</div>' +
        '<div class="td-seg" role="tablist" aria-label="Answer key mode">' +
          '<button type="button" class="' + (state.keyMode === 'create' ? 'is-on' : '') + '" data-key-mode="create">Create answer sheet</button>' +
          '<button type="button" class="' + (state.keyMode === 'upload' ? 'is-on' : '') + '" data-key-mode="upload">Upload answer sheet</button>' +
        '</div>' +
      '</div>' +

      uploadBlock +

      '<div class="td-toolbar">' +
        '<span class="td-pill">' + esc(state.examTitle) + ' &middot; ' + totalPaperMarks() + ' marks</span>' +
        '<div class="td-toolbar-group">' +
          '<button type="button" class="td-btn-sm" id="fillSampleKeyBtn">Auto-fill sample model answers</button>' +
        '</div>' +
      '</div>' +

      '<div class="td-list">' + cards + '</div>' +

      '<div class="td-foot">' +
        '<button type="button" class="btn btn-ghost" id="backTo1Btn"><span class="btn-label">Back to question paper</span></button>' +
        '<div class="td-foot-right">' +
          '<button type="button" class="btn btn-teal" id="toStep3Btn"><span class="btn-label">Next: Generate rubric</span><span class="btn-arrow" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M4 10h12M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button>' +
        '</div>' +
      '</div>';
  }

  function renderStep3() {
    ensureRubricDraft(false);
    var balanced = allRubricsBalanced();
    var statusBanner = state.rubricConfirmed
      ? '<div class="td-banner"><span><b>Rubric confirmed.</b> Locked for ' + state.questions.length + ' questions (' + totalPaperMarks() + ' marks total). Ready to evaluate student sheets.</span><span class="td-pill is-teal">Confirmed</span></div>'
      : (!balanced
          ? '<div class="td-banner is-warn"><span>One or more questions have criterion marks that do not add up to the question max marks. Adjust criteria or click Sync max marks.</span></div>'
          : '<div class="td-banner"><span>Review each question&rsquo;s generated rubric criteria and click <b>Confirm rubric</b> before uploading student answer sheets.</span><span class="td-pill">Draft</span></div>');

    var itemsHtml = state.questions.map(function (q, i) {
      var r = state.rubric[q.id];
      var sum = rubricSum(q.id);
      var max = Number(q.marks) || 0;
      var mismatch = Math.abs(sum - max) >= 0.01;
      var critRows = r.criteria.map(function (c, cIdx) {
        return '<div class="td-criterion" data-crit-qid="' + esc(q.id) + '" data-crit-id="' + esc(c.id) + '">' +
          '<input class="td-input" type="text" data-crit-field="text" value="' + esc(c.text) + '" placeholder="Criterion ' + (cIdx + 1) + '">' +
          '<div class="td-marks-wrap"><input class="td-input" type="number" min="0.5" max="50" step="0.5" data-crit-field="marks" value="' + esc(c.marks) + '"><span>m</span></div>' +
          '<button type="button" class="td-icon-btn" data-remove-crit="' + esc(c.id) + '" data-qid="' + esc(q.id) + '" aria-label="Remove criterion">&times;</button>' +
        '</div>';
      }).join('');

      return '<div class="td-panel-card">' +
        '<div class="td-panel-top">' +
          '<div class="td-q-title"><span class="td-q-num">Q' + (i + 1) + '</span><b>' + esc(q.text) + '</b></div>' +
          '<div class="td-toolbar-group">' +
            '<span class="td-pill ' + (mismatch ? 'is-pen' : 'is-teal') + '">' + sum + ' / ' + max + ' marks</span>' +
            '<span class="td-pill ' + (state.rubricConfirmed ? 'is-dark' : '') + '">' + (state.rubricConfirmed ? 'Confirmed' : 'AI drafted') + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="td-criteria-list">' + critRows + '</div>' +
        '<div class="td-rubric-foot">' +
          '<label class="td-check"><input type="checkbox" data-toggle-partial="' + esc(q.id) + '"' + (r.partialCredit ? ' checked' : '') + '>Allow step marking / partial credit</label>' +
          '<div class="td-toolbar-group">' +
            (mismatch ? '<button type="button" class="td-btn-sm" data-sync-marks="' + esc(q.id) + '">Sync max (' + sum + 'm)</button>' : '') +
            '<button type="button" class="td-btn-sm" data-add-crit="' + esc(q.id) + '">+ Add criterion</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('');

    return '' +
      '<div class="td-head">' +
        '<div>' +
          '<span class="td-eyebrow"><i></i>Step 3 of 5 &middot; Question-wise rubric</span>' +
          '<h3>Generate and confirm question-wise rubric</h3>' +
          '<p>Each question is broken into mark-bearing criteria from your question paper and answer key.</p>' +
        '</div>' +
        '<div class="td-toolbar-group">' +
          '<button type="button" class="td-btn-sm is-dark" id="regenRubricBtn">' + (state.rubricGenerating ? 'Generating...' : 'Generate question-wise rubric') + '</button>' +
        '</div>' +
      '</div>' +

      statusBanner +

      '<div class="td-list">' + itemsHtml + '</div>' +

      '<div class="td-foot">' +
        '<button type="button" class="btn btn-ghost" id="backTo2Btn"><span class="btn-label">Back to answer key</span></button>' +
        '<div class="td-foot-right">' +
          (!state.rubricConfirmed
            ? '<button type="button" class="btn btn-dark" id="confirmOnlyBtn"><span class="btn-label">Confirm rubric</span></button>'
            : '') +
          '<button type="button" class="btn btn-teal" id="confirmAndNextBtn"><span class="btn-label">' + (state.rubricConfirmed ? 'Next: Upload student sheets' : 'Confirm rubric & upload sheets') + '</span><span class="btn-arrow" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M4 10h12M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button>' +
        '</div>' +
      '</div>';
  }

  function renderStep4() {
    var bulkPanel = '' +
      '<label class="td-drop" id="bulkDrop">' +
        '<input type="file" id="bulkFilesInput" multiple accept=".pdf,.png,.jpg,.jpeg,.webp,.txt" hidden>' +
        '<div class="td-drop-left">' +
          '<span class="hu-ico"><svg viewBox="0 0 20 20"><path d="M10 13V4M6.5 7.5L10 4l3.5 3.5M4 13.5v2.5h12v-2.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
          '<span><b>Drop multiple scanned student answer sheets (PDF or images)</b><small>Up to 200 sheets at once &middot; QR cover sheets match each scan to a student</small></span>' +
        '</div>' +
        '<button type="button" class="td-btn-sm is-dark" id="loadSampleBatchBtn">Load sample class batch (4 students)</button>' +
      '</label>';

    var ind = state.indDraft;
    var indAnswerInputs = state.questions.map(function (q, i) {
      return '<div class="td-ans-row">' +
        '<label for="ind-ans-' + esc(q.id) + '">Q' + (i + 1) + ' (' + esc(q.marks) + 'm) &middot; ' + esc(q.text) + '</label>' +
        '<textarea class="td-textarea" id="ind-ans-' + esc(q.id) + '" data-ind-ans="' + esc(q.id) + '" placeholder="Type student response for Q' + (i + 1) + '...">' + esc(ind.answers[q.id] || '') + '</textarea>' +
      '</div>';
    }).join('');

    var indPanel = '' +
      '<div class="td-panel-card">' +
        '<div class="td-panel-top">' +
          '<b>Individual student details</b>' +
          '<div class="td-seg">' +
            '<button type="button" class="' + (ind.inputMode === 'type' ? 'is-on' : '') + '" data-ind-mode="type">Type / sample answers</button>' +
            '<button type="button" class="' + (ind.inputMode === 'file' ? 'is-on' : '') + '" data-ind-mode="file">Upload single sheet file</button>' +
          '</div>' +
        '</div>' +
        '<div class="td-ind-grid">' +
          '<div class="td-field"><label for="indName">Student name</label><input class="td-input" id="indName" type="text" value="' + esc(ind.name) + '" placeholder="e.g. Ananya Reddy"></div>' +
          '<div class="td-field"><label for="indRoll">Roll no.</label><input class="td-input" id="indRoll" type="text" value="' + esc(ind.roll) + '" placeholder="05"></div>' +
          '<div class="td-field"><label for="indSec">Section</label><input class="td-input" id="indSec" type="text" value="' + esc(ind.section) + '" placeholder="X-A"></div>' +
        '</div>' +
        (ind.inputMode === 'file'
          ? ('<label class="td-drop" id="indDrop">' +
              '<input type="file" id="indFileInput" accept=".pdf,.png,.jpg,.jpeg,.webp,.txt" hidden>' +
              '<div class="td-drop-left">' +
                '<span class="hu-ico"><svg viewBox="0 0 20 20"><path d="M10 13V4M6.5 7.5L10 4l3.5 3.5M4 13.5v2.5h12v-2.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
                '<span><b>Drop this student&rsquo;s scanned answer sheet</b><small>PDF, image, or TXT copy for ' + esc(ind.name || 'student') + '</small></span>' +
              '</div>' +
            '</label>' + renderFilePreview(ind.file))
          : ('<div class="td-toolbar">' +
              '<span class="td-pill">Handwritten preview in blue ink</span>' +
              '<button type="button" class="td-btn-sm" id="fillSampleIndBtn">Load sample student answers</button>' +
            '</div>' +
            '<div class="td-list">' + indAnswerInputs + '</div>')) +
        '<div class="td-toolbar">' +
          '<span class="td-pill is-teal">Adds directly to the evaluation queue below</span>' +
          '<button type="button" class="td-btn-sm is-dark" id="addIndQueueBtn">+ Add individual sheet to queue</button>' +
        '</div>' +
      '</div>';

    var queueHtml = state.studentQueue.length
      ? state.studentQueue.map(function (s) {
          return '<li>' +
            '<span class="td-pill ' + (s.mode === 'bulk' ? 'is-teal' : '') + '">' + (s.mode === 'bulk' ? 'Bulk QR' : 'Individual') + '</span>' +
            '<span><b>' + esc(s.name) + '</b> <small style="color:var(--ink-soft)">&middot; Roll ' + esc(s.roll) + ' (' + esc(s.section) + ')</small></span>' +
            '<span style="color:var(--ink-soft)">' + esc(s.fileName || 'Typed responses') + '</span>' +
            '<span class="td-pill is-teal">Ready</span>' +
            '<button type="button" class="td-icon-btn" data-remove-stu="' + esc(s.id) + '" aria-label="Remove student sheet">&times;</button>' +
          '</li>';
        }).join('')
      : '<li style="display:block;color:var(--ink-soft);text-align:center;padding:18px">No student answer sheets queued yet. Load a sample bulk batch, upload files, or add an individual sheet above.</li>';

    return '' +
      '<div class="td-head">' +
        '<div>' +
          '<span class="td-eyebrow"><i></i>Step 4 of 5 &middot; Upload student answer sheets</span>' +
          '<h3>Bulk class batch or individual answer sheet</h3>' +
          '<p>Choose either upload mode (or combine both in the same evaluation queue) against your confirmed rubric.</p>' +
        '</div>' +
        '<span class="td-pill is-teal">Confirmed rubric: ' + state.questions.length + ' Qs &middot; ' + totalPaperMarks() + ' marks</span>' +
      '</div>' +

      '<div class="td-mode-cards" role="tablist" aria-label="Student answer sheet upload options">' +
        '<button type="button" class="td-mode-card ' + (state.uploadOption === 'bulk' ? 'is-on' : '') + '" data-upload-option="bulk">' +
          '<div class="td-mode-top"><b>Bulk student answer sheets</b><span class="td-pill is-teal">QR batch</span></div>' +
          '<span>Upload multiple scanned PDFs or images at once; QR cover sheets match each copy to its student.</span>' +
        '</button>' +
        '<button type="button" class="td-mode-card ' + (state.uploadOption === 'individual' ? 'is-on' : '') + '" data-upload-option="individual">' +
          '<div class="td-mode-top"><b>Individual answer sheet</b><span class="td-pill">Single copy</span></div>' +
          '<span>Evaluate one student&rsquo;s sheet by uploading a file or entering responses directly.</span>' +
        '</button>' +
      '</div>' +

      (state.uploadOption === 'bulk' ? bulkPanel : indPanel) +

      '<div class="td-queue">' +
        '<div class="td-queue-head"><span>Evaluation queue (' + state.studentQueue.length + ' / ' + MAX_DEMO_SHEETS + ' ' + (state.studentQueue.length === 1 ? 'sheet' : 'sheets') + ' &middot; Demo limit)</span>' +
          (state.studentQueue.length ? '<button type="button" class="td-reset" id="clearQueueBtn">Clear queue</button>' : '') +
        '</div>' +
        (state.queueLimitMsg ? '<div class="td-banner is-warn" style="margin:10px 14px 0">' + esc(state.queueLimitMsg) + '</div>' : '') +
        '<ul class="td-queue-list">' + queueHtml + '</ul>' +
      '</div>' +

      '<div class="td-foot">' +
        '<button type="button" class="btn btn-ghost" id="backTo3Btn"><span class="btn-label">Back to rubric</span></button>' +
        '<div class="td-foot-right">' +
          '<button type="button" class="btn btn-teal" id="runEvalBtn"><span class="btn-label">' +
            (state.studentQueue.length
              ? 'Run AI marking (' + state.studentQueue.length + ')'
              : (state.uploadOption === 'individual' ? 'Evaluate individual sheet' : 'Run AI marking (sample batch)')) +
          '</span><span class="btn-arrow" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M4 10h12M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button>' +
        '</div>' +
      '</div>';
  }

  function renderStep5() {
    if (state.evaluating) {
      return '' +
        '<div class="td-panel-card" style="padding:28px;text-align:center;gap:14px">' +
          '<span class="td-eyebrow" style="margin-inline:auto"><i></i>Checking against confirmed rubric</span>' +
          '<h3 style="margin:0;font:500 24px/1.2 var(--font-display)">Marking ' + state.studentQueue.length + ' student ' + (state.studentQueue.length === 1 ? 'sheet' : 'sheets') + '...</h3>' +
          '<p style="color:var(--ink-soft);font-size:14px">Applying question-wise criteria and preparing red-pen copies for teacher review.</p>' +
          '<div class="hm-bar" style="max-width:460px;width:100%;margin:6px auto"><i style="width:' + state.evalProgress + '%"></i></div>' +
        '</div>';
    }

    var ev = state.evaluations[state.activeStudentIdx];
    if (!ev) return '';
    var maxTotal = totalPaperMarks();
    var stuTotal = studentTotal(ev);
    var approvedCount = state.evaluations.filter(function (e) { return e.approved; }).length;
    var avg = state.evaluations.length
      ? roundHalf(state.evaluations.reduce(function (s, e) { return s + studentTotal(e); }, 0) / state.evaluations.length)
      : 0;

    var stuTabs = state.evaluations.map(function (e, idx) {
      return '<button type="button" class="td-stu-tab' + (idx === state.activeStudentIdx ? ' is-on' : '') + (e.approved ? ' is-approved' : '') + '" data-select-stu="' + idx + '">' +
        '<span class="dot"></span>' +
        '<span>' + esc(e.name) + ' &middot; ' + studentTotal(e) + '/' + maxTotal + '</span>' +
      '</button>';
    }).join('');

    var sheetContent = '';
    if (ev.activeView === 'scan' && ev.file) {
      sheetContent = renderFilePreview(ev.file);
    } else {
      sheetContent = '<ul class="td-sheet-list">' + ev.items.map(function (it) {
        return '<li>' +
          '<div class="td-sheet-top">' +
            '<span class="td-sheet-q">Ans ' + it.qNum + ' &middot; ' + esc(it.qText) + '</span>' +
            '<span class="td-sheet-mark">' + (it.teacherMarks >= it.maxMarks ? '&#10003; ' : (it.teacherMarks > 0 ? '~ ' : '&#10007; ')) + it.teacherMarks + '/' + it.maxMarks + '</span>' +
          '</div>' +
          '<p class="td-sheet-hand">' + esc(it.studentAnswer) + '</p>' +
          '<p class="td-sheet-pen"><span>' + esc(it.feedback) + '</span><b>' + (it.adjusted ? 'Teacher edited' : 'AI pass') + '</b></p>' +
        '</li>';
      }).join('') + '</ul>';
    }

    var filteredItems = ev.items.filter(function (it) {
      return state.reviewFilter === 'all' || it.flagged || it.teacherMarks < it.maxMarks;
    });

    var evalCards = (filteredItems.length ? filteredItems : ev.items).map(function (it) {
      var critHtml = it.criteria.map(function (c) {
        var icon = c.status === 'met' ? '&#10003;' : (c.status === 'partial' ? '~' : '&#10007;');
        var cls = c.status === 'met' ? 'is-met' : 'is-miss';
        return '<span class="' + cls + '"><span>' + icon + ' ' + esc(c.text) + '</span><b>' + c.got + '/' + c.max + '</b></span>';
      }).join('');

      return '<div class="td-eval-card' + (it.flagged && !ev.approved ? ' is-flag' : '') + '" data-eval-q="' + esc(it.qId) + '">' +
        '<div class="td-eval-top">' +
          '<b>Q' + it.qNum + ' &middot; Rubric check</b>' +
          '<span class="td-pill ' + (it.flagged ? 'is-pen' : 'is-teal') + '">' + (it.adjusted ? 'Teacher adjusted' : it.confidence + '% AI confidence') + '</span>' +
        '</div>' +
        '<div class="td-eval-crit">' + critHtml + '</div>' +
        '<div class="td-override">' +
          '<div class="td-stepper-num">' +
            '<button type="button" data-mark-delta="-0.5" data-qid="' + esc(it.qId) + '" aria-label="Decrease mark by 0.5">-</button>' +
            '<span>' + it.teacherMarks + ' / ' + it.maxMarks + '</span>' +
            '<button type="button" data-mark-delta="0.5" data-qid="' + esc(it.qId) + '" aria-label="Increase mark by 0.5">+</button>' +
          '</div>' +
          '<input class="td-input" style="flex:1;min-width:160px;height:32px;font-size:12.5px" type="text" data-teacher-note="' + esc(it.qId) + '" value="' + esc(it.feedback) + '" aria-label="Red-pen feedback note">' +
        '</div>' +
      '</div>';
    }).join('');

    return '' +
      '<div class="td-head">' +
        '<div>' +
          '<span class="td-eyebrow"><i></i>Step 5 of 5 &middot; Red-pen review &amp; teacher verification</span>' +
          '<h3>AI marked every sheet. Teacher verifies every mark.</h3>' +
          '<p>Select any evaluated sheet below, inspect criteria matches, adjust marks if needed, and click Verify.</p>' +
        '</div>' +
        '<div class="td-toolbar-group">' +
          '<span class="td-pill">Batch avg: ' + avg + ' / ' + maxTotal + '</span>' +
          '<span class="td-pill is-teal">' + approvedCount + ' / ' + state.evaluations.length + ' verified</span>' +
          '<button type="button" class="td-btn-sm" id="exportCsvBtn">Export CSV</button>' +
        '</div>' +
      '</div>' +

      '<div class="td-stu-bar">' +
        '<div class="td-stu-tabs">' + stuTabs + '</div>' +
        (state.evaluations.length > 1 && approvedCount < state.evaluations.length
          ? '<button type="button" class="td-btn-sm is-dark" id="approveAllBtn">Verify all (' + state.evaluations.length + ')</button>'
          : '') +
      '</div>' +

      '<div class="td-review">' +
        '<div class="td-sheet">' +
          '<div class="td-panel-top">' +
            '<div class="hr-seg">' +
              '<b class="' + (ev.activeView === 'annotated' ? 'on' : '') + '" data-sheet-view="annotated" style="cursor:pointer">Red-pen copy</b>' +
              (ev.file ? '<b class="' + (ev.activeView === 'scan' ? 'on' : '') + '" data-sheet-view="scan" style="cursor:pointer">Uploaded scan</b>' : '<b class="on" style="opacity:.6">Sample ink view</b>') +
            '</div>' +
            '<span class="td-pill">' + esc(ev.mode === 'bulk' ? 'Bulk QR' : 'Individual') + '</span>' +
          '</div>' +
          '<p class="hr-id">' + esc(ev.name) + ' &middot; Roll ' + esc(ev.roll) + ' &middot; ' + esc(ev.section) + ' &middot; ' + esc(state.examTitle) + '</p>' +
          sheetContent +
        '</div>' +

        '<div class="td-side">' +
          '<div class="hr-stu">' +
            '<span class="hr-av">' + esc(ev.name.split(' ').map(function (p) { return p[0]; }).join('').slice(0, 2).toUpperCase()) + '</span>' +
            '<span><b>' + esc(ev.name) + '</b><small>' + esc(ev.fileName || 'Typed answer sheet') + '</small></span>' +
            '<span class="hr-score"><b>' + stuTotal + ' / ' + maxTotal + '</b><small>' + (ev.approved ? 'Verified by teacher' : 'Pending verification') + '</small></span>' +
          '</div>' +
          '<div class="hr-filter">' +
            '<button type="button" class="td-reset" style="height:28px;border:0;background:transparent;padding:0;' + (state.reviewFilter === 'all' ? 'color:var(--ink);font-weight:600;box-shadow:0 1px 0 var(--ink)' : '') + '" data-rev-filter="all">All (' + ev.items.length + ')</button>' +
            '<button type="button" class="td-reset" style="height:28px;border:0;background:transparent;padding:0;' + (state.reviewFilter === 'flagged' ? 'color:var(--ink);font-weight:600;box-shadow:0 1px 0 var(--ink)' : '') + '" data-rev-filter="flagged">Flagged / partial (' + ev.items.filter(function (x) { return x.flagged || x.teacherMarks < x.maxMarks; }).length + ')</button>' +
          '</div>' +
          '<div class="td-list">' + evalCards + '</div>' +
          '<div class="td-toolbar" style="margin-top:auto;padding-top:8px">' +
            '<button type="button" class="td-btn-sm" id="downloadReportBtn">Download red-pen report</button>' +
            '<button type="button" class="btn ' + (ev.approved ? 'btn-dark' : 'btn-teal') + '" id="approveStudentBtn" style="height:40px">' +
              '<span class="btn-label">' + (ev.approved ? 'Verified by teacher' : 'Verify sheet for ' + esc(ev.name.split(' ')[0])) + '</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="td-foot">' +
        '<button type="button" class="btn btn-ghost" id="backTo4Btn"><span class="btn-label">Upload more sheets</span></button>' +
        '<div class="td-foot-right">' +
          '<button type="button" class="btn btn-dark" id="doneDemoBtn"><span class="btn-label">Finish demo</span></button>' +
        '</div>' +
      '</div>';
  }

  var lastRenderedStep = -1;

  function render() {
    var stepChanged = lastRenderedStep !== state.step;
    lastRenderedStep = state.step;
    renderStepper();
    if (state.step === 0) bodyEl.innerHTML = renderStep1();
    else if (state.step === 1) bodyEl.innerHTML = renderStep2();
    else if (state.step === 2) bodyEl.innerHTML = renderStep3();
    else if (state.step === 3) bodyEl.innerHTML = renderStep4();
    else bodyEl.innerHTML = renderStep5();
    if (stepChanged) bodyEl.scrollTop = 0;
    bindStepEvents();
  }

  function bindDropZone(dropEl, fileInput, onFiles) {
    if (!dropEl || !fileInput) return;
    fileInput.addEventListener('change', function () {
      if (fileInput.files && fileInput.files.length) onFiles(Array.prototype.slice.call(fileInput.files));
    });
    dropEl.addEventListener('dragover', function (e) {
      e.preventDefault();
      dropEl.classList.add('is-drag');
    });
    dropEl.addEventListener('dragleave', function () {
      dropEl.classList.remove('is-drag');
    });
    dropEl.addEventListener('drop', function (e) {
      e.preventDefault();
      dropEl.classList.remove('is-drag');
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
        onFiles(Array.prototype.slice.call(e.dataTransfer.files));
      }
    });
  }

  function bindStepEvents() {
    // Stepper jumps
    stepperEl.querySelectorAll('[data-go-step]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = parseInt(btn.getAttribute('data-go-step'), 10);
        if (target <= state.maxUnlocked) {
          state.step = target;
          render();
        }
      });
    });

    if (state.step === 0) {
      bodyEl.querySelectorAll('[data-paper-mode]').forEach(function (b) {
        b.addEventListener('click', function () {
          state.paperMode = b.getAttribute('data-paper-mode');
          render();
        });
      });
      var ex = document.getElementById('tdExamTitle');
      var bd = document.getElementById('tdBoardSubject');
      if (ex) ex.addEventListener('input', function () { state.examTitle = ex.value; });
      if (bd) bd.addEventListener('input', function () { state.boardSubject = bd.value; });

      bodyEl.querySelectorAll('.td-q-card').forEach(function (card) {
        var qid = card.getAttribute('data-qid');
        var q = state.questions.find(function (item) { return item.id === qid; });
        if (!q) return;
        card.querySelectorAll('[data-q-field]').forEach(function (inp) {
          inp.addEventListener('input', function () {
            var f = inp.getAttribute('data-q-field');
            if (f === 'marks') {
              q.marks = Math.max(0.5, Number(inp.value) || 0.5);
              var stat = bodyEl.querySelector('.td-stat-box b');
              if (stat) stat.textContent = totalPaperMarks() + ' marks';
            } else {
              q[f] = inp.value;
            }
            state.rubricConfirmed = false;
            state.rubricGenerated = false;
          });
        });
      });

      bodyEl.querySelectorAll('[data-remove-q]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (state.questions.length <= 1) return;
          var qid = b.getAttribute('data-remove-q');
          state.questions = state.questions.filter(function (q) { return q.id !== qid; });
          state.rubricConfirmed = false;
          state.rubricGenerated = false;
          render();
        });
      });

      var addBtn = document.getElementById('addQuestionBtn');
      if (addBtn) addBtn.addEventListener('click', function () {
        state.questions.push({
          id: 'q' + (state.questions.length + 1) + '-' + Date.now().toString(36).slice(-3),
          text: 'New question prompt',
          type: 'Short answer',
          marks: 2
        });
        state.rubricConfirmed = false;
        state.rubricGenerated = false;
        render();
      });

      var resetSampleBtn = document.getElementById('resetSamplePaperBtn');
      if (resetSampleBtn) resetSampleBtn.addEventListener('click', function () {
        state.questions = createSamplePaper();
        state.modelAnswers = createSampleModelAnswers();
        state.rubricConfirmed = false;
        state.rubricGenerated = false;
        render();
      });

      var sampleFileBtn = document.getElementById('loadSamplePaperFileBtn');
      if (sampleFileBtn) sampleFileBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        state.questions = createSamplePaper();
        state.paperFile = {
          name: 'physics_midterm_2026.pdf',
          size: '418 KB',
          isSample: true,
          text: 'PHYSICS MID-TERM · CLASS X (CBSE) · TOTAL MARKS: 14\n' +
            createSamplePaper().map(function (q, i) {
              return 'Q' + (i + 1) + '. ' + q.text + ' [' + q.marks + ' marks]';
            }).join('\n')
        };
        render();
      });

      var clearFile = bodyEl.querySelector('[data-clear-file]');
      if (clearFile) clearFile.addEventListener('click', function () { state.paperFile = null; render(); });

      bindDropZone(document.getElementById('paperDrop'), document.getElementById('paperFileInput'), function (files) {
        readUploadedFile(files[0], function (info) {
          state.paperFile = info;
          if (info.text) {
            var parsed = parseQuestionsFromText(info.text);
            if (parsed.length) state.questions = parsed;
          }
          state.rubricConfirmed = false;
          state.rubricGenerated = false;
          render();
        });
      });

      document.getElementById('toStep2Btn').addEventListener('click', function () {
        state.maxUnlocked = Math.max(state.maxUnlocked, 1);
        state.step = 1;
        render();
      });
    }

    else if (state.step === 1) {
      bodyEl.querySelectorAll('[data-key-mode]').forEach(function (b) {
        b.addEventListener('click', function () {
          state.keyMode = b.getAttribute('data-key-mode');
          render();
        });
      });

      bodyEl.querySelectorAll('[data-key-input]').forEach(function (ta) {
        ta.addEventListener('input', function () {
          state.modelAnswers[ta.getAttribute('data-key-input')] = ta.value;
          state.rubricConfirmed = false;
          state.rubricGenerated = false;
        });
      });

      var fillKey = document.getElementById('fillSampleKeyBtn');
      if (fillKey) fillKey.addEventListener('click', function () {
        var samples = createSampleModelAnswers();
        state.questions.forEach(function (q) {
          if (samples[q.id]) state.modelAnswers[q.id] = samples[q.id];
          else if (!state.modelAnswers[q.id]) state.modelAnswers[q.id] = 'Key concept stated clearly; supporting steps or formula shown; final result with SI units.';
        });
        state.rubricConfirmed = false;
        state.rubricGenerated = false;
        render();
      });

      var sampleKeyFile = document.getElementById('loadSampleKeyFileBtn');
      if (sampleKeyFile) sampleKeyFile.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var samples = createSampleModelAnswers();
        state.questions.forEach(function (q) { if (samples[q.id]) state.modelAnswers[q.id] = samples[q.id]; });
        state.keyFile = {
          name: 'model_answers_key.pdf',
          size: '312 KB',
          isSample: true,
          text: 'MODEL ANSWER SHEET · TEACHER REFERENCE\n' +
            state.questions.map(function (q, i) {
              return 'Ans ' + (i + 1) + ': ' + (state.modelAnswers[q.id] || 'Key steps & formula');
            }).join('\n')
        };
        render();
      });

      var clearKey = bodyEl.querySelector('[data-clear-file]');
      if (clearKey) clearKey.addEventListener('click', function () { state.keyFile = null; render(); });

      bindDropZone(document.getElementById('keyDrop'), document.getElementById('keyFileInput'), function (files) {
        readUploadedFile(files[0], function (info) {
          state.keyFile = info;
          if (info.text) {
            var mapped = parseAnswersFromText(info.text);
            Object.keys(mapped).forEach(function (k) { state.modelAnswers[k] = mapped[k]; });
          }
          state.rubricConfirmed = false;
          state.rubricGenerated = false;
          render();
        });
      });

      document.getElementById('backTo1Btn').addEventListener('click', function () { state.step = 0; render(); });
      document.getElementById('toStep3Btn').addEventListener('click', function () {
        if (!state.rubricGenerated) {
          ensureRubricDraft(true);
          state.rubricGenerated = true;
        }
        state.maxUnlocked = Math.max(state.maxUnlocked, 2);
        state.step = 2;
        render();
      });
    }

    else if (state.step === 2) {
      var regen = document.getElementById('regenRubricBtn');
      if (regen) regen.addEventListener('click', function () {
        var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduced) {
          ensureRubricDraft(true);
          state.rubricGenerated = true;
          state.rubricConfirmed = false;
          render();
          return;
        }
        state.rubricGenerating = true;
        render();
        setTimeout(function () {
          state.rubricGenerating = false;
          ensureRubricDraft(true);
          state.rubricGenerated = true;
          state.rubricConfirmed = false;
          render();
        }, 420);
      });

      bodyEl.querySelectorAll('.td-criterion').forEach(function (row) {
        var qid = row.getAttribute('data-crit-qid');
        var cid = row.getAttribute('data-crit-id');
        var crit = state.rubric[qid] && state.rubric[qid].criteria.find(function (c) { return c.id === cid; });
        if (!crit) return;
        row.querySelectorAll('[data-crit-field]').forEach(function (inp) {
          inp.addEventListener('input', function () {
            var f = inp.getAttribute('data-crit-field');
            crit[f] = f === 'marks' ? Math.max(0.5, Number(inp.value) || 0.5) : inp.value;
            state.rubricConfirmed = false;
          });
          if (inp.getAttribute('data-crit-field') === 'marks') {
            inp.addEventListener('change', function () { render(); });
          }
        });
      });

      bodyEl.querySelectorAll('[data-remove-crit]').forEach(function (b) {
        b.addEventListener('click', function () {
          var qid = b.getAttribute('data-qid');
          var cid = b.getAttribute('data-remove-crit');
          if (!state.rubric[qid] || state.rubric[qid].criteria.length <= 1) return;
          state.rubric[qid].criteria = state.rubric[qid].criteria.filter(function (c) { return c.id !== cid; });
          state.rubricConfirmed = false;
          render();
        });
      });

      bodyEl.querySelectorAll('[data-add-crit]').forEach(function (b) {
        b.addEventListener('click', function () {
          var qid = b.getAttribute('data-add-crit');
          state.rubric[qid].criteria.push({
            id: qid + '-c-' + Date.now().toString(36).slice(-4),
            text: 'Additional marking criterion',
            marks: 1
          });
          state.rubricConfirmed = false;
          render();
        });
      });

      bodyEl.querySelectorAll('[data-sync-marks]').forEach(function (b) {
        b.addEventListener('click', function () {
          var qid = b.getAttribute('data-sync-marks');
          var q = state.questions.find(function (x) { return x.id === qid; });
          if (q) {
            q.marks = rubricSum(qid);
            state.rubricConfirmed = false;
            render();
          }
        });
      });

      bodyEl.querySelectorAll('[data-toggle-partial]').forEach(function (chk) {
        chk.addEventListener('change', function () {
          var qid = chk.getAttribute('data-toggle-partial');
          if (state.rubric[qid]) state.rubric[qid].partialCredit = chk.checked;
          state.rubricConfirmed = false;
        });
      });

      document.getElementById('backTo2Btn').addEventListener('click', function () { state.step = 1; render(); });

      var confirmOnly = document.getElementById('confirmOnlyBtn');
      if (confirmOnly) confirmOnly.addEventListener('click', function () {
        if (!allRubricsBalanced()) {
          state.questions.forEach(function (q) { q.marks = rubricSum(q.id); });
        }
        state.rubricConfirmed = true;
        state.maxUnlocked = Math.max(state.maxUnlocked, 3);
        render();
      });

      document.getElementById('confirmAndNextBtn').addEventListener('click', function () {
        if (!allRubricsBalanced()) {
          state.questions.forEach(function (q) { q.marks = rubricSum(q.id); });
        }
        state.rubricConfirmed = true;
        state.maxUnlocked = Math.max(state.maxUnlocked, 3);
        state.step = 3;
        render();
      });
    }

    else if (state.step === 3) {
      bodyEl.querySelectorAll('[data-upload-option]').forEach(function (b) {
        b.addEventListener('click', function () {
          state.uploadOption = b.getAttribute('data-upload-option');
          render();
        });
      });

      var sampleBatchBtn = document.getElementById('loadSampleBatchBtn');
      if (sampleBatchBtn) sampleBatchBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        state.queueLimitMsg = '';
        var existingIds = {};
        state.studentQueue.forEach(function (s) { existingIds[s.id] = true; });
        var skipped = 0;
        createSampleStudents().forEach(function (s) {
          if (existingIds[s.id]) return;
          if (state.studentQueue.length < MAX_DEMO_SHEETS) state.studentQueue.push(s);
          else skipped++;
        });
        if (skipped > 0) {
          state.queueLimitMsg = 'Demo evaluates up to ' + MAX_DEMO_SHEETS + ' answer sheets per run. Remove a queued sheet to swap, or book a live demo for unlimited batches.';
        }
        render();
      });

      bindDropZone(document.getElementById('bulkDrop'), document.getElementById('bulkFilesInput'), function (files) {
        state.queueLimitMsg = '';
        var slots = Math.max(0, MAX_DEMO_SHEETS - state.studentQueue.length);
        var accepted = files.slice(0, slots);
        if (files.length > slots) {
          state.queueLimitMsg = 'Demo evaluates up to ' + MAX_DEMO_SHEETS + ' answer sheets per run (' + accepted.length + ' added). Remove a queued sheet to swap.';
        }
        if (!accepted.length) { render(); return; }
        var remaining = accepted.length;
        accepted.forEach(function (file, idx) {
          readUploadedFile(file, function (info) {
            var base = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
            var rollNum = String(state.studentQueue.length + idx + 1).padStart(2, '0');
            var parsedAnswers = info.text ? parseAnswersFromText(info.text) : {};
            state.studentQueue.push({
              id: 'bulk-' + Date.now().toString(36) + '-' + idx,
              mode: 'bulk',
              name: base || ('Student ' + rollNum),
              roll: rollNum,
              section: 'X-A',
              file: info,
              fileName: info.name,
              answers: parsedAnswers
            });
            remaining--;
            if (remaining === 0) render();
          });
        });
      });

      bodyEl.querySelectorAll('[data-ind-mode]').forEach(function (b) {
        b.addEventListener('click', function () {
          state.indDraft.inputMode = b.getAttribute('data-ind-mode');
          render();
        });
      });

      var indName = document.getElementById('indName');
      var indRoll = document.getElementById('indRoll');
      var indSec = document.getElementById('indSec');
      if (indName) indName.addEventListener('input', function () { state.indDraft.name = indName.value; });
      if (indRoll) indRoll.addEventListener('input', function () { state.indDraft.roll = indRoll.value; });
      if (indSec) indSec.addEventListener('input', function () { state.indDraft.section = indSec.value; });

      bodyEl.querySelectorAll('[data-ind-ans]').forEach(function (ta) {
        ta.addEventListener('input', function () {
          state.indDraft.answers[ta.getAttribute('data-ind-ans')] = ta.value;
        });
      });

      var fillInd = document.getElementById('fillSampleIndBtn');
      if (fillInd) fillInd.addEventListener('click', function () {
        var sample = createSampleStudents()[1];
        state.questions.forEach(function (q) {
          state.indDraft.answers[q.id] = sample.answers[q.id] || 'Attempted answer with partial working.';
        });
        render();
      });

      var clearIndFile = bodyEl.querySelector('[data-clear-file]');
      if (clearIndFile) clearIndFile.addEventListener('click', function () { state.indDraft.file = null; render(); });

      bindDropZone(document.getElementById('indDrop'), document.getElementById('indFileInput'), function (files) {
        readUploadedFile(files[0], function (info) {
          state.indDraft.file = info;
          if (info.text) state.indDraft.answers = parseAnswersFromText(info.text);
          render();
        });
      });

      var addInd = document.getElementById('addIndQueueBtn');
      if (addInd) addInd.addEventListener('click', function () {
        if (state.studentQueue.length >= MAX_DEMO_SHEETS) {
          state.queueLimitMsg = 'Demo evaluates up to ' + MAX_DEMO_SHEETS + ' answer sheets per run. Remove a queued sheet to add this student.';
          render();
          return;
        }
        state.queueLimitMsg = '';
        var d = state.indDraft;
        var hasAns = Object.keys(d.answers).some(function (k) { return String(d.answers[k] || '').trim().length > 0; });
        if (!hasAns && !d.file) {
          var sample = createSampleStudents()[0];
          state.questions.forEach(function (q) {
            if (sample.answers[q.id]) d.answers[q.id] = sample.answers[q.id];
          });
        }
        state.studentQueue.push({
          id: 'ind-' + Date.now().toString(36),
          mode: 'individual',
          name: (d.name || 'Individual Student').trim(),
          roll: (d.roll || '05').trim(),
          section: (d.section || 'X-A').trim(),
          file: d.file,
          fileName: d.file ? d.file.name : 'Typed individual sheet',
          answers: Object.assign({}, d.answers)
        });
        d.file = null;
        d.answers = {};
        d.roll = String(parseInt(d.roll || '5', 10) + 1).padStart(2, '0');
        render();
      });

      bodyEl.querySelectorAll('[data-remove-stu]').forEach(function (b) {
        b.addEventListener('click', function () {
          var sid = b.getAttribute('data-remove-stu');
          state.studentQueue = state.studentQueue.filter(function (s) { return s.id !== sid; });
          state.queueLimitMsg = '';
          render();
        });
      });

      var clearQ = document.getElementById('clearQueueBtn');
      if (clearQ) clearQ.addEventListener('click', function () { state.studentQueue = []; state.queueLimitMsg = ''; render(); });

      document.getElementById('backTo3Btn').addEventListener('click', function () { state.step = 2; render(); });

      document.getElementById('runEvalBtn').addEventListener('click', function () {
        if (state.studentQueue.length === 0) {
          if (state.uploadOption === 'individual') {
            var d = state.indDraft;
            var hasAny = Object.keys(d.answers).some(function (k) { return String(d.answers[k] || '').trim().length > 0; });
            if (!hasAny && !d.file) {
              var sample = createSampleStudents()[0];
              state.questions.forEach(function (q) { if (sample.answers[q.id]) d.answers[q.id] = sample.answers[q.id]; });
            }
            state.studentQueue.push({
              id: 'ind-' + Date.now().toString(36),
              mode: 'individual',
              name: (d.name || 'Individual Student').trim(),
              roll: (d.roll || '05').trim(),
              section: (d.section || 'X-A').trim(),
              file: d.file,
              fileName: d.file ? d.file.name : 'Typed individual sheet',
              answers: Object.assign({}, d.answers)
            });
          } else {
            state.studentQueue = createSampleStudents();
          }
        }

        state.maxUnlocked = 4;
        state.step = 4;
        var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduced) {
          state.evaluations = state.studentQueue.map(evaluateStudentSheet);
          state.activeStudentIdx = 0;
          state.evaluating = false;
          render();
          return;
        }
        state.evaluating = true;
        state.evalProgress = 25;
        render();
        setTimeout(function () {
          state.evalProgress = 72;
          var bar = bodyEl.querySelector('.hm-bar i');
          if (bar) bar.style.width = '72%';
        }, 260);
        setTimeout(function () {
          state.evaluations = state.studentQueue.map(evaluateStudentSheet);
          state.activeStudentIdx = 0;
          state.evaluating = false;
          render();
        }, 680);
      });
    }

    else if (state.step === 4 && !state.evaluating) {
      var ev = state.evaluations[state.activeStudentIdx];
      bodyEl.querySelectorAll('[data-select-stu]').forEach(function (b) {
        b.addEventListener('click', function () {
          state.activeStudentIdx = parseInt(b.getAttribute('data-select-stu'), 10);
          render();
        });
      });

      bodyEl.querySelectorAll('[data-sheet-view]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (!ev) return;
          ev.activeView = b.getAttribute('data-sheet-view');
          render();
        });
      });

      bodyEl.querySelectorAll('[data-rev-filter]').forEach(function (b) {
        b.addEventListener('click', function () {
          state.reviewFilter = b.getAttribute('data-rev-filter');
          render();
        });
      });

      bodyEl.querySelectorAll('[data-mark-delta]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (!ev) return;
          var qid = b.getAttribute('data-qid');
          var delta = Number(b.getAttribute('data-mark-delta'));
          var it = ev.items.find(function (x) { return x.qId === qid; });
          if (!it) return;
          it.teacherMarks = Math.max(0, Math.min(it.maxMarks, roundHalf(it.teacherMarks + delta)));
          it.adjusted = true;
          ev.approved = false;
          render();
        });
      });

      bodyEl.querySelectorAll('[data-teacher-note]').forEach(function (inp) {
        inp.addEventListener('input', function () {
          if (!ev) return;
          var qid = inp.getAttribute('data-teacher-note');
          var it = ev.items.find(function (x) { return x.qId === qid; });
          if (!it) return;
          it.feedback = inp.value;
          it.adjusted = true;
          ev.approved = false;
        });
      });

      var approveBtn = document.getElementById('approveStudentBtn');
      if (approveBtn && ev) approveBtn.addEventListener('click', function () {
        ev.approved = true;
        render();
      });

      var approveAll = document.getElementById('approveAllBtn');
      if (approveAll) approveAll.addEventListener('click', function () {
        state.evaluations.forEach(function (e) { e.approved = true; });
        render();
      });

      var exportCsv = document.getElementById('exportCsvBtn');
      if (exportCsv) exportCsv.addEventListener('click', function () {
        var maxTotal = totalPaperMarks();
        var rows = [['Roll', 'Student Name', 'Section', 'Mode', 'Total Marks', 'Max Marks', 'Teacher Status']];
        state.evaluations.forEach(function (e) {
          rows.push([e.roll, e.name, e.section, e.mode, studentTotal(e), maxTotal, e.approved ? 'Approved' : 'Pending']);
        });
        var csv = rows.map(function (r) {
          return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(',');
        }).join('\n');
        var blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'marker-ai-results.csv';
        a.click();
      });

      var dlReport = document.getElementById('downloadReportBtn');
      if (dlReport && ev) dlReport.addEventListener('click', function () {
        var lines = [
          'MARKER.AI — RED-PEN STUDENT EVALUATION REPORT (SAMPLE WORKSPACE)',
          'Exam: ' + state.examTitle + ' (' + state.boardSubject + ')',
          'Student: ' + ev.name + ' | Roll: ' + ev.roll + ' | Section: ' + ev.section,
          'Final Score: ' + studentTotal(ev) + ' / ' + totalPaperMarks(),
          'Approval Status: ' + (ev.approved ? 'Approved by Teacher' : 'Pending Teacher Approval'),
          '------------------------------------------------------------'
        ];
        ev.items.forEach(function (it) {
          lines.push('Q' + it.qNum + ': ' + it.qText);
          lines.push('  Student answer: ' + it.studentAnswer);
          lines.push('  Marks: ' + it.teacherMarks + ' / ' + it.maxMarks);
          lines.push('  Red-pen note: ' + it.feedback);
        });
        var blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'red-pen-' + ev.roll + '-' + ev.name.toLowerCase().replace(/\s+/g, '-') + '.txt';
        a.click();
      });

      document.getElementById('backTo4Btn').addEventListener('click', function () { state.step = 3; render(); });
      document.getElementById('doneDemoBtn').addEventListener('click', function () { dialog.close(); });
    }
  }

  function openDemo() {
    render();
    if (typeof dialog.showModal === 'function') dialog.showModal();
  }

  document.querySelectorAll('[data-try-demo], a[href="#try-demo"]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      openDemo();
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', function () { dialog.close(); });
  dialog.addEventListener('click', function (e) {
    if (e.target === dialog) dialog.close();
  });
  if (resetBtn) resetBtn.addEventListener('click', function () {
    state.objectUrls.forEach(function (u) { URL.revokeObjectURL(u); });
    state = initialState();
    render();
  });
})();
