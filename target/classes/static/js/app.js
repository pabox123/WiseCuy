(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const liveRegion = (container, className = 'interaction-status') => {
    let region = container.querySelector(`.${className}`);
    if (!region) {
      region = document.createElement('p');
      region.className = `${className} visually-hidden`;
      region.setAttribute('aria-live', 'polite');
      region.setAttribute('aria-atomic', 'true');
      container.append(region);
    }
    return region;
  };

  const initSkipLink = () => {
    if (document.querySelector('.skip-link')) return;
    const main = document.querySelector('main[id]') || document.querySelector('main');
    if (!main) return;
    if (!main.id) main.id = 'main-content';
    const link = document.createElement('a');
    link.href = `#${main.id}`;
    link.className = 'skip-link';
    link.textContent = 'Saltar al contenido principal';
    document.body.prepend(link);
  };

  const initSidebar = () => {
    const sidebar = document.querySelector('.sidebar');
    const navbar = document.querySelector('.navbar');
    if (!sidebar || !navbar) return;

    if (!sidebar.id) sidebar.id = 'mobile-sidebar';
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'navbar-menu-toggle btn-icon';
    toggle.setAttribute('aria-label', 'Abrir menú de navegación');
    toggle.setAttribute('aria-controls', sidebar.id);
    toggle.setAttribute('aria-expanded', 'false');
    toggle.innerHTML = '<span aria-hidden="true">☰</span>';
    navbar.prepend(toggle);

    const overlay = document.createElement('button');
    overlay.type = 'button';
    overlay.className = 'sidebar-overlay';
    overlay.setAttribute('aria-label', 'Cerrar menú de navegación');
    overlay.tabIndex = -1;
    document.body.append(overlay);

    const close = () => {
      sidebar.classList.remove('open');
      overlay.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Abrir menú de navegación');
      document.body.classList.remove('sidebar-open');
      toggle.focus();
    };
    const open = () => {
      sidebar.classList.add('open');
      overlay.classList.add('open');
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Cerrar menú de navegación');
      document.body.classList.add('sidebar-open');
      const target = sidebar.querySelector('a, button, input, [tabindex="0"]');
      target?.focus();
    };
    toggle.addEventListener('click', () => {
      sidebar.classList.contains('open') ? close() : open();
    });
    overlay.addEventListener('click', close);
    sidebar.addEventListener('click', (event) => {
      if (event.target.closest('a')) close();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && sidebar.classList.contains('open')) close();
    });
  };

  const initModals = () => {
    let activeModal = null;
    let returnFocus = null;
    const modals = [...document.querySelectorAll('.modal[role="dialog"]')];

    const closeModal = (modal = activeModal) => {
      if (!modal) return;
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
      if (activeModal === modal) activeModal = null;
      if (returnFocus?.isConnected) returnFocus.focus();
    };

    const openModal = (modal, trigger) => {
      if (!modal) return;
      if (activeModal && activeModal !== modal) closeModal(activeModal);
      returnFocus = trigger || document.querySelector('main');
      if (returnFocus && !returnFocus.hasAttribute('tabindex')) returnFocus.tabIndex = -1;
      activeModal = modal;
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      const focusable = modal.querySelector('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])');
      (focusable || modal.querySelector('.modal-content'))?.focus();
    };

    modals.forEach((modal) => {
      modal.setAttribute('aria-hidden', 'true');
      const content = modal.querySelector('.modal-content');
      if (content && !content.hasAttribute('tabindex')) content.tabIndex = -1;
      if (modal.hasAttribute('data-modal-autoshow')) openModal(modal, null);
      modal.addEventListener('click', (event) => {
        if (event.target.closest('.modal-overlay')) closeModal(modal);
        const closeControl = event.target.closest('.modal-close');
        if (closeControl && (closeControl.getAttribute('href') === '#' || !closeControl.getAttribute('href'))) {
          event.preventDefault();
          closeModal(modal);
        }
      });
    });

    document.addEventListener('click', (event) => {
      const trigger = event.target.closest('[data-modal-target], a[href^="#"]');
      if (!trigger) return;
      const modalId = trigger.dataset.modalTarget || trigger.hash.slice(1);
      const modal = document.getElementById(modalId.replace(/^#/, ''));
      if (!modal?.matches('.modal[role="dialog"]')) return;
      event.preventDefault();
      openModal(modal, trigger);
    });

    document.addEventListener('keydown', (event) => {
      if (!activeModal) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeModal();
        return;
      }
      if (event.key !== 'Tab') return;
      const items = [...activeModal.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')]
        .filter((item) => item.offsetParent !== null);
      if (!items.length) {
        event.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  };

  const flashcards = [
    ['¿Qué pueblos originarios habitaban el territorio colombiano antes de la llegada de los españoles?', 'Muiscas, Quimbayas, Taironas, Zenúes, entre otros.'],
    ['¿En qué región se asentó principalmente la Confederación Muisca?', 'En el altiplano cundiboyacense.'],
    ['¿Qué ciudad construyeron los Tayronas en la Sierra Nevada de Santa Marta?', 'Teyuna, conocida como Ciudad Perdida.'],
    ['¿Por qué son conocidos los Quimbayas?', 'Por su destacada orfebrería.'],
    ['¿Quién lideró la conquista del territorio muisca?', 'Gonzalo Jiménez de Quesada.'],
  ];

  const initFlashcards = () => {
    document.querySelectorAll('.fichas-content').forEach((container) => {
      const card = container.querySelector('.flashcard');
      const question = card?.querySelector('.flashcard-question');
      const answer = card?.querySelector('.flashcard-answer');
      const count = container.querySelector('[data-flashcard-count]') || container.querySelector('.fichas-header > div:last-child');
      const [previous, next] = container.querySelectorAll('.fichas-nav .flashcard-arrow');
      const flip = container.querySelector('.fichas-btn');
      const resultsPanel = container.querySelector('[data-flashcard-results]');
      if (!card || !question || !answer) return;

      let index = 0;
      const render = () => {
        question.textContent = flashcards[index][0];
        answer.textContent = flashcards[index][1];
        if (count) count.textContent = `Ficha ${index + 1} de ${flashcards.length}`;
        if (previous) previous.disabled = index === 0;
        if (next) next.disabled = index === flashcards.length - 1;
        card.setAttribute('aria-label', `Ficha ${index + 1} de ${flashcards.length}`);
        const isFlipped = card.classList.contains('flipped');
        card.querySelector('.flashcard-front')?.setAttribute('aria-hidden', String(isFlipped));
        card.querySelector('.flashcard-back')?.setAttribute('aria-hidden', String(!isFlipped));
        if (flip) flip.textContent = isFlipped ? 'Ver pregunta' : 'Ver respuesta';
      };
      let completed = false;
      const showCompletion = () => {
        completed = true;
        if (!resultsPanel) {
          showMessageModal('Fichas completadas', 'Terminaste de repasar las cinco fichas.', [
            { label: 'Volver a estudiar', href: '/estudiar' },
            { label: 'Repasar de nuevo', action: () => { index = 0; card.classList.remove('flipped'); render(); completed = false; } },
          ]);
          return;
        }
        container.querySelector('.fichas-header').hidden = true;
        container.querySelector('.fichas-card-container').hidden = true;
        container.querySelector('.fichas-nav').hidden = true;
        container.querySelector('.cuestionario-actions').hidden = true;
        resultsPanel.hidden = false;
        resultsPanel.querySelector('h2').focus();
      };
      const flipCard = () => {
        card.classList.toggle('flipped');
        render();
        if (index === flashcards.length - 1 && card.classList.contains('flipped') && !completed) {
          showCompletion();
        }
      };
      resultsPanel?.querySelector('[data-flashcard-replay]')?.addEventListener('click', () => {
        completed = false;
        index = 0;
        card.classList.remove('flipped');
        resultsPanel.hidden = true;
        container.querySelector('.fichas-header').hidden = false;
        container.querySelector('.fichas-card-container').hidden = false;
        container.querySelector('.fichas-nav').hidden = false;
        container.querySelector('.cuestionario-actions').hidden = false;
        render();
        card.focus();
      });
      flip?.addEventListener('click', (event) => {
        event.preventDefault();
        flipCard();
      });
      card.addEventListener('click', (event) => {
        if (event.target.closest('button, a')) return;
        flipCard();
      });
      card.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          flipCard();
        }
      });
      previous?.addEventListener('click', () => {
        if (index > 0) index -= 1;
        card.classList.remove('flipped');
        render();
      });
      next?.addEventListener('click', () => {
        if (index < flashcards.length - 1) index += 1;
        card.classList.remove('flipped');
        render();
      });
      render();
    });
  };

  const quizQuestions = [
    { question: '¿Qué cultura prehispánica colombiana es asociada con la leyenda de “El Dorado” debido a sus rituales con oro en la laguna de Guatavita?', options: ['Cultura Quimbaya', 'Cultura Muisca', 'Cultura Tairona'], answer: 1 },
    { question: '¿En qué región se asentó principalmente la Confederación Muisca?', options: ['La Amazonía', 'El altiplano cundiboyacense', 'La Sierra Nevada'], answer: 1 },
    { question: '¿Qué ciudad construyeron los Tayronas en la Sierra Nevada de Santa Marta?', options: ['Teyuna', 'Bacatá', 'Popayán'], answer: 0 },
    { question: '¿Por qué son reconocidos los Quimbayas?', options: ['Su navegación oceánica', 'Su orfebrería', 'Sus caminos incas'], answer: 1 },
    { question: '¿Quién lideró la conquista del territorio muisca?', options: ['Sebastián de Belalcázar', 'Nicolás de Federmán', 'Gonzalo Jiménez de Quesada'], answer: 2 },
    { question: '¿Qué producto era central en el intercambio muisca?', options: ['La sal', 'El caucho', 'El cacao'], answer: 0 },
    { question: '¿Dónde se ubicó principalmente la cultura Tairona?', options: ['En la Sierra Nevada de Santa Marta', 'En el valle del Cauca', 'En los Llanos Orientales'], answer: 0 },
    { question: '¿Qué técnica artística destacó entre las culturas prehispánicas de Colombia?', options: ['La orfebrería', 'La imprenta', 'La porcelana'], answer: 0 },
  ];

  const initQuiz = () => {
    const main = document.querySelector('[data-quiz]');
    if (!main) return;
    const questionText = main.querySelector('.cuestionario-question-text');
    const options = [...main.querySelectorAll('.cuestionario-option')];
    const grid = [...main.querySelectorAll('.question-grid-btn')];
    const label = main.querySelector('.cuestionario-header .cuestionario-grid-label');
    const resultPanel = main.querySelector('[data-quiz-results]');
    let next = main.querySelector('[data-quiz-next]');
    if (!next) {
      next = main.querySelector('.cuestionario-actions a');
      if (next) {
        next.removeAttribute('href');
        next.removeAttribute('aria-label');
        next.setAttribute('role', 'button');
        next.dataset.quizNext = '';
      }
    }
    if (!questionText || !options.length || !next) return;
    questionText.tabIndex = -1;
    const feedback = liveRegion(main);
    const answers = Array(quizQuestions.length).fill(null);
    let current = 0;
    const showResults = () => {
      const score = answers.filter((answer, index) => answer === quizQuestions[index].answer).length;
      if (!resultPanel) {
        showMessageModal(`Resultado: ${score} de ${quizQuestions.length}`, 'Cuestionario completado.', [
          { label: 'Volver a estudiar', href: '/estudiar' },
        ]);
        return;
      }
      const unit = main.querySelector('.cuestionario-unit').textContent.match(/unidad\s+\d+/i)?.[0] || 'Unidad 1';
      resultPanel.querySelector('[data-quiz-completed]').textContent = `COMPLETASTE: ${unit.toUpperCase()}`;
      resultPanel.querySelector('[data-quiz-score]').textContent = `Puntuación: ${score} de ${quizQuestions.length}`;
      resultPanel.querySelector('[data-quiz-message]').textContent =
        score >= 6 ? '¡Buen trabajo! Completaste el cuestionario.' : 'Cuestionario completado. Repasa el contenido e inténtalo de nuevo.';
      main.querySelector('.cuestionario-header').hidden = true;
      main.querySelector('.cuestionario-question').hidden = true;
      main.querySelector('.cuestionario-grid').hidden = true;
      main.querySelector('.cuestionario-actions').hidden = true;
      resultPanel.hidden = false;
      resultPanel.querySelector('h2').focus();
    };
    resultPanel?.querySelector('[data-quiz-replay]')?.addEventListener('click', () => {
      answers.fill(null);
      current = 0;
      resultPanel.hidden = true;
      main.querySelector('.cuestionario-header').hidden = false;
      main.querySelector('.cuestionario-question').hidden = false;
      main.querySelector('.cuestionario-grid').hidden = false;
      main.querySelector('.cuestionario-actions').hidden = false;
      render();
      questionText.focus();
    });

    const render = () => {
      const entry = quizQuestions[current];
      questionText.textContent = entry.question;
      label.innerHTML = `<strong>Pregunta ${current + 1}</strong> de ${quizQuestions.length}`;
      options.forEach((button, index) => {
        button.lastElementChild.textContent = entry.options[index];
        button.setAttribute('aria-checked', String(answers[current] === index));
        button.classList.toggle('selected', answers[current] === index);
        button.classList.remove('correct', 'incorrect');
      });
      grid.forEach((button, index) => {
        button.classList.toggle('current', index === current);
        button.classList.toggle('answered', answers[index] === quizQuestions[index].answer);
        button.classList.toggle('wrong', answers[index] !== null && answers[index] !== quizQuestions[index].answer);
        button.setAttribute('aria-current', index === current ? 'step' : 'false');
        button.setAttribute('aria-label', `Pregunta ${index + 1}${answers[index] === null ? '' : answers[index] === quizQuestions[index].answer ? ', respondida correctamente' : ', respondida incorrectamente'}${index === current ? ', actual' : ''}`);
      });
      next.textContent = current === quizQuestions.length - 1 ? 'Ver resultados' : 'Pregunta Siguiente';
    };
    options.forEach((button, index) => button.addEventListener('keydown', (event) => {
      if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(event.key)) return;
      event.preventDefault();
      const direction = ['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : -1;
      const nextOption = options[(index + direction + options.length) % options.length];
      nextOption.focus();
      nextOption.click();
    }));
    options.forEach((button, index) => button.addEventListener('click', () => {
      answers[current] = index;
      options.forEach((option, optionIndex) => {
        option.setAttribute('aria-checked', String(optionIndex === index));
        option.classList.toggle('selected', optionIndex === index);
      });
      feedback.textContent = `Respuesta seleccionada: ${quizQuestions[current].options[index]}`;
      render();
    }));
    grid.forEach((button, index) => button.addEventListener('click', () => {
      current = index;
      render();
      questionText.focus?.();
    }));
    next.addEventListener('click', (event) => {
      event.preventDefault();
      if (answers[current] === null) {
        feedback.textContent = 'Selecciona una respuesta antes de continuar.';
        options[0].focus();
        return;
      }
      if (current < quizQuestions.length - 1) {
        current += 1;
        render();
        questionText.focus?.();
        return;
      }
      showResults();
    });
    render();
  };

  const showMessageModal = (title, message, actions = [], onDismiss = null) => {
    const previousFocus = document.activeElement;
    const modal = document.createElement('div');
    modal.className = 'modal is-open';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'interaction-modal-title');
    modal.setAttribute('aria-hidden', 'false');
    modal.innerHTML = `<div class="modal-overlay" aria-hidden="true"></div><section class="modal-content" tabindex="-1"><button type="button" class="modal-close btn-icon" aria-label="Cerrar diálogo">×</button><h2 id="interaction-modal-title"></h2><p></p><div class="interaction-modal-actions"></div></section>`;
    modal.querySelector('h2').textContent = title;
    modal.querySelector('p').textContent = message;
    const actionContainer = modal.querySelector('.interaction-modal-actions');
    let closed = false;
    const close = (notify = true) => {
      if (closed) return;
      closed = true;
      modal.remove();
      document.body.classList.remove('modal-open');
      if (previousFocus?.isConnected && !previousFocus.disabled) previousFocus.focus();
      else document.querySelector('main')?.focus();
      if (notify) onDismiss?.();
    };
    actions.forEach((action) => {
      const button = document.createElement(action.href ? 'a' : 'button');
      button.className = 'btn btn-primary';
      button.textContent = action.label;
      if (action.href) button.href = action.href;
      else {
        button.type = 'button';
        button.addEventListener('click', () => {
          close(false);
          action.action();
        });
      }
      actionContainer.append(button);
    });
    document.body.append(modal);
    document.body.classList.add('modal-open');
    modal.querySelector('.modal-close').addEventListener('click', close);
    modal.querySelector('.modal-overlay').addEventListener('click', close);
    modal.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        close();
        return;
      }
      if (event.key === 'Tab') {
        const focusable = [...modal.querySelectorAll('a[href], button:not([disabled])')];
        if (focusable.length && event.shiftKey && document.activeElement === focusable[0]) {
          event.preventDefault();
          focusable[focusable.length - 1].focus();
        } else if (focusable.length && !event.shiftKey && document.activeElement === focusable[focusable.length - 1]) {
          event.preventDefault();
          focusable[0].focus();
        }
      }
    });
    modal.querySelector('.modal-content').focus();
  };

  const gameQuestions = [
    { name: 'Unidad 1: Los Pueblos Originarios y la Conquista', question: '¿Qué cultura prehispánica colombiana es asociada con la leyenda de “El Dorado”?', options: ['Cultura Quimbaya', 'Cultura Muisca', 'Cultura Tairona'], answer: 1 },
    { name: 'Unidad 2: La Colonia y el Grito de Independencia', question: '¿En qué fecha comenzó el proceso de independencia de Santa Fe?', options: ['20 de julio de 1810', '7 de agosto de 1819', '11 de noviembre de 1811'], answer: 0 },
    { name: 'Unidad 3: La Gran Colombia y el Siglo XIX', question: '¿Quién fue el principal líder de la independencia de la Nueva Granada?', options: ['Simón Bolívar', 'Francisco de Paula Santander', 'Antonio Nariño'], answer: 0 },
    { name: 'Unidad 4: El Siglo XX: Violencia y Frente Nacional', question: '¿Qué acontecimiento de 1948 desencadenó el Bogotazo?', options: ['La firma del Frente Nacional', 'El asesinato de Jorge Eliécer Gaitán', 'La separación de Panamá'], answer: 1 },
  ];
  const initGame = () => {
    const main = document.querySelector('.jugar-content');
    const isOnline = location.pathname.includes('/online');
    if (!main || (!isOnline && main.dataset.gameMode !== 'ia')) return;
    const question = main.querySelector('.jugar-question-text');
    const unitLabel = main.querySelector('.jugar-unit');
    const options = [...main.querySelectorAll('.jugar-option')];
    if (!question || !options.length) return;

    const feedback = liveRegion(main);
    question.tabIndex = -1;
    let current = 0;
    let answered = false;
    const results = Array(gameQuestions.length).fill(null);
    const onlineResults = main.querySelector('[data-online-results]');
    const iaResults = main.querySelector('[data-ia-results]');
    const showIaResults = () => {
      if (!iaResults) return;
      const score = results.filter(Boolean).length;
      const answeredCount = results.filter((result) => result !== null).length;
      main.querySelector('.jugar-main').hidden = true;
      iaResults.querySelector('[data-ia-score]').textContent = `${score} de ${gameQuestions.length}`;
      iaResults.querySelector('[data-ia-correct]').textContent =
        `Respondiste ${answeredCount} de ${gameQuestions.length} preguntas (${score} correctas).`;
      iaResults.hidden = false;
      iaResults.querySelector('#ia-results-title').focus();
    };
    const replayIaMatch = () => {
      results.fill(null);
      current = 0;
      renderUnit();
      iaResults.hidden = true;
      main.querySelector('.jugar-main').hidden = false;
      question.focus();
    };
    const showOnlineResults = () => {
      const score = results.filter(Boolean).length;
      const answeredCount = results.filter((result) => result !== null).length;
      main.querySelector('.jugar-main').hidden = true;
      onlineResults.querySelector('[data-online-score]').textContent = `${score} de ${gameQuestions.length}`;
      onlineResults.querySelector('[data-online-answers]').textContent =
        `Respondiste ${answeredCount} de ${gameQuestions.length} preguntas.`;
      onlineResults.hidden = false;
      onlineResults.querySelector('#online-result-title').focus();
    };
    const replayOnlineMatch = () => {
      results.fill(null);
      current = 0;
      renderUnit();
      onlineResults.hidden = true;
      main.querySelector('.jugar-main').hidden = false;
      question.focus();
    };
    if (isOnline) {
      gameQuestions[0] = {
        name: unitLabel.textContent,
        question: question.textContent,
        options: options.map((button) => button.lastElementChild.textContent),
        answer: 1,
      };
    }
    const renderUnit = () => {
      const entry = gameQuestions[current];
      unitLabel.textContent = entry.name;
      question.textContent = entry.question;
      options.forEach((button, index) => {
        button.lastElementChild.textContent = entry.options[index];
        button.classList.remove('correct', 'incorrect', 'selected');
        button.setAttribute('aria-checked', 'false');
        button.disabled = false;
      });
      answered = false;
    };
    if (!isOnline) {
      document.querySelectorAll('.jugar-unit-btn').forEach((button, index) => {
        button.addEventListener('click', () => {
          current = index;
          document.querySelectorAll('.jugar-unit-btn').forEach((item, buttonIndex) => {
            item.classList.toggle('active', index === buttonIndex);
            item.setAttribute('aria-pressed', String(index === buttonIndex));
          });
          renderUnit();
          feedback.textContent = `Preguntas de ${gameQuestions[index].name}`;
        });
      });
    }

    const waiting = document.querySelector('[data-online-waiting]');
    if (isOnline && waiting) {
      main.setAttribute('aria-busy', 'true');
      window.setTimeout(() => {
        waiting.hidden = true;
        main.hidden = false;
        main.removeAttribute('aria-busy');
        question.focus?.();
      }, reducedMotion ? 0 : 800);
    }

    options.forEach((button, index) => button.addEventListener('keydown', (event) => {
      if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(event.key)) return;
      event.preventDefault();
      const direction = ['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : -1;
      const nextOption = options[(index + direction + options.length) % options.length];
      nextOption.focus();
      if (!answered) nextOption.click();
    }));
    options.forEach((button, index) => button.addEventListener('click', () => {
      if (answered) return;
      answered = true;
      const isCorrect = index === gameQuestions[current].answer;
      results[current] = isCorrect;
      options.forEach((option, optionIndex) => {
        option.disabled = true;
        option.setAttribute('aria-checked', String(optionIndex === index));
        if (optionIndex === gameQuestions[current].answer) option.classList.add('correct');
        else if (optionIndex === index) option.classList.add('incorrect');
      });
      feedback.textContent = isCorrect ? 'Respuesta correcta.' : `Respuesta incorrecta. La respuesta correcta es ${gameQuestions[current].options[gameQuestions[current].answer]}.`;
      if (isOnline) {
        const lastQuestion = current === gameQuestions.length - 1;
        const actions = lastQuestion
          ? [{ label: 'Ver resultado final', action: showOnlineResults }]
          : [
              { label: 'Siguiente pregunta', action: () => { current += 1; renderUnit(); question.focus(); } },
              { label: 'Finalizar partida', action: showOnlineResults },
            ];
        showMessageModal(
          isCorrect ? '¡Respuesta correcta!' : '¡Respuesta incorrecta!',
          feedback.textContent,
          actions,
          () => {
            answered = false;
            options.forEach((option) => { option.disabled = false; });
          }
        );
      } else {
        showMessageModal(isCorrect ? '¡Correcto!' : '¡Incorrecto!', feedback.textContent, [
          { label: 'Intentar de nuevo', action: renderUnit },
          {
            label: current < gameQuestions.length - 1 ? 'Siguiente unidad' : 'Finalizar práctica',
            action: () => {
              if (current < gameQuestions.length - 1) {
                current += 1;
                renderUnit();
                return;
              }
              showIaResults();
            },
          },
        ]);
      }
    }));

    const finish = document.querySelector('.finish-btn');
    finish?.addEventListener('click', () => {
      showIaResults();
    });
    if (isOnline) {
      main.querySelector('[data-online-replay]')?.addEventListener('click', replayOnlineMatch);
    } else {
      iaResults?.querySelector('[data-ia-replay]')?.addEventListener('click', replayIaMatch);
    }
    renderUnit();
  };

  const initDashboardFilter = () => {
    const search = document.querySelector('.dashboard-search-input');
    const list = document.querySelector('.activity-list');
    if (!search || !list) return;
    const items = [...list.querySelectorAll('.activity-item')];
    const feedback = liveRegion(list);
    search.addEventListener('input', () => {
      const query = search.value.trim().toLocaleLowerCase('es');
      let visible = 0;
      items.forEach((item) => {
        const match = item.textContent.toLocaleLowerCase('es').includes(query);
        item.hidden = !match;
        if (match) visible += 1;
      });
      feedback.textContent = query ? `${visible} ${visible === 1 ? 'tema encontrado' : 'temas encontrados'}.` : '';
    });
  };

  const initAvatars = () => {
    const list = document.querySelector('.avatar-list');
    const detail = document.querySelector('.avatar-detail');
    if (!list || !detail) return;
    const name = detail.querySelector('.avatar-detail-name');
    const price = detail.querySelector('.avatar-detail-price');
    const image = detail.querySelector('.avatar-large');
    const buy = detail.querySelector('.avatar-buy-btn');
    const feedback = liveRegion(detail);
    list.querySelectorAll('.avatar-list-item').forEach((item) => {
      item.addEventListener('click', () => {
        const locked = item.getAttribute('aria-disabled') === 'true';
        list.querySelectorAll('.avatar-list-item').forEach((other) => {
          other.classList.remove('selected');
          other.setAttribute('aria-selected', 'false');
        });
        item.classList.add('selected');
        item.setAttribute('aria-selected', 'true');
        name.textContent = item.querySelector('.avatar-name').textContent;
        price.textContent = item.querySelector('.avatar-price').textContent;
        image.innerHTML = item.querySelector('.avatar-thumb').innerHTML;
        image.classList.toggle('locked', locked);
        buy.setAttribute('aria-label', `Comprar ${name.textContent} por ${price.textContent}`);
        buy.disabled = locked;
        feedback.textContent = locked ? `${name.textContent} seleccionado. Este avatar está bloqueado.` : `${name.textContent} seleccionado.`;
      });
    });
    buy?.addEventListener('click', () => {
      feedback.textContent = 'La compra se puede completar cuando el servicio de tienda esté disponible.';
    });
  };

  const initCurrency = () => {
    const input = document.querySelector('#cantidad');
    const form = document.querySelector('.convertir-form');
    if (input) {
      const feedback = liveRegion(form);
      document.querySelectorAll('.convertir-shortcut').forEach((button) => {
        button.addEventListener('click', () => {
          const amount = Number(button.textContent.trim());
          const max = Number(input.max);
          input.value = String(Math.min(amount, max));
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.focus();
          feedback.textContent = `Cantidad seleccionada: ${input.value} CuyPoints.`;
        });
      });
      input.addEventListener('input', () => {
        const amount = Number(input.value);
        input.setCustomValidity(amount > Number(input.max) ? 'La cantidad supera tu saldo disponible.' : amount < 0 ? 'Ingresa una cantidad positiva.' : '');
      });
      form?.addEventListener('submit', (event) => {
        event.preventDefault();
        input.reportValidity();
        if (!input.value || !input.checkValidity()) return;
        feedback.textContent = 'La conversión no está conectada a un servicio; no se realizó ningún canje.';
      });
    }
    document.querySelectorAll('.pago-option').forEach((button) => {
      button.addEventListener('click', () => {
        document.querySelectorAll('.pago-option').forEach((option) => {
          option.classList.remove('selected');
          option.setAttribute('aria-checked', 'false');
        });
        button.classList.add('selected');
        button.setAttribute('aria-checked', 'true');
        liveRegion(button.closest('.pago-main')).textContent = `${button.getAttribute('aria-label')} seleccionado. La compra aún no está conectada.`;
      });
    });
  };

  document.addEventListener('DOMContentLoaded', () => {
    const apiPage = document.body.dataset.apiPage;
    const apiConnectedPages = ['admin', 'avatar', 'convertir', 'cuestionario', 'dashboard',
      'fichas', 'juego', 'ranking', 'unidad', 'pago'];
    initSkipLink();
    initSidebar();
    initModals();
    if (apiPage === 'dashboard') return;
    if (apiConnectedPages.includes(apiPage)) return;
    initFlashcards();
    initQuiz();
    initGame();
    initDashboardFilter();
    initAvatars();
    initCurrency();
  });
})();
