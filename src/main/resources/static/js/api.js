(() => {
  let csrfToken;
  let csrfHeader;

  const request = async (url, options = {}) => {
    const method = options.method || 'GET';
    const headers = new Headers(options.headers || {});
    if (options.body && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    if (method !== 'GET' && method !== 'HEAD') {
      if (!csrfToken) {
        const csrfResponse = await fetch('/api/auth/csrf', { credentials: 'same-origin' });
        if (!csrfResponse.ok) throw new Error('No se pudo validar la sesión. Vuelve a iniciar sesión.');
        const csrf = await csrfResponse.json();
        csrfToken = csrf.token;
        csrfHeader = csrf.headerName;
      }
      headers.set(csrfHeader, csrfToken);
    }
    const response = await fetch(url, { credentials: 'same-origin', ...options, method, headers });
    if (response.status === 401 && document.body.dataset.apiPage !== 'auth' && location.pathname !== '/') {
      window.location.assign('/login?expired=true');
      throw new Error('Tu sesión terminó. Inicia sesión de nuevo.');
    }
    if (!response.ok) {
      let message = `La solicitud falló (${response.status}).`;
      try {
        const body = await response.json();
        message = body.message || body.error || message;
      } catch {
        const text = await response.text();
        if (text) message = text;
      }
      throw new Error(message);
    }
    if (response.status === 204) return null;
    return response.json();
  };

  const post = (url, body) => request(url, { method: 'POST', body: JSON.stringify(body) });
  const put = (url, body) => request(url, { method: 'PUT', body: JSON.stringify(body) });
  const select = (selector, parent = document) => parent.querySelector(selector);
  const all = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const setError = (form, message) => {
    const region = select('[data-form-error]', form);
    if (!region) return;
    region.textContent = message || '';
    region.hidden = !message;
  };
  const create = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  };
  const currentUnitId = (units) => {
    const requested = Number(new URLSearchParams(location.search).get('unidadId'));
    return units.find((unit) => unit.id === requested)?.id || units[0]?.id;
  };
  const loadUnitData = async () => {
    const units = await request('/api/estudiar/unidades');
    const unitId = currentUnitId(units);
    const unit = units.find((item) => item.id === unitId);
    if (!unit) throw new Error('No hay unidades de estudio disponibles.');
    const themes = await request(`/api/estudiar/unidades/${unit.id}/temas`);
    const requestedTheme = Number(new URLSearchParams(location.search).get('temaId'));
    const theme = themes.find((item) => item.id === requestedTheme) || themes[0];
    if (!theme) throw new Error('Esta unidad aún no tiene temas publicados.');
    return { units, unit, themes, theme };
  };
  const showStatus = (container, message, isError = false) => {
    let region = select('[data-api-status]', container);
    if (!region) {
      region = create('p', 'api-feedback');
      region.dataset.apiStatus = '';
      region.setAttribute('role', isError ? 'alert' : 'status');
      region.setAttribute('aria-live', 'polite');
      container.append(region);
    }
    region.textContent = message;
    region.classList.toggle('is-error', isError);
  };

  const roleLanding = (role) => {
    if (role === 'ADMIN') return '/admin';
    if (role === 'PROFESOR') return '/ranking';
    return '/estudiar';
  };

  const initSession = async () => {
    all('[data-logout]').forEach((button) => button.addEventListener('click', async () => {
      try {
        await post('/api/auth/logout', {});
        window.location.assign('/login?logout=true');
      } catch (error) {
        showStatus(button.parentElement, error.message, true);
      }
    }));
    try {
      const user = await request('/api/auth/me');
      all('[data-current-user]').forEach((element) => {
        element.textContent = user.displayName;
        element.title = user.role;
      });
      all('[data-cuy-points]').forEach((element) => {
        element.textContent = Number(user.cuypoints).toLocaleString('es-CO');
      });
      all('[data-student-feature]').forEach((element) => {
        element.hidden = user.role === 'PROFESOR';
      });
      all('[data-teacher-feature]').forEach((element) => {
        element.hidden = !['PROFESOR', 'ADMIN'].includes(user.role);
      });
      all('[data-admin-feature]').forEach((element) => {
        element.hidden = user.role !== 'ADMIN';
      });
      if (location.pathname === '/') window.location.replace(roleLanding(user.role));
      if (document.body.dataset.apiPage === 'auth') window.location.replace(roleLanding(user.role));
    } catch (error) {
      if (document.body.dataset.apiPage !== 'auth') {
        all('[data-login-link]').forEach((link) => { link.hidden = false; });
        all('[data-logout]').forEach((button) => { button.hidden = true; });
        if (!['/'].includes(location.pathname)) {
          all('[data-student-feature], [data-teacher-feature], [data-admin-feature]')
            .forEach((element) => { element.hidden = true; });
        }
      }
    }
  };

  const initAuth = () => {
    const login = select('[data-login-form]');
    login?.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!login.reportValidity()) return;
      setError(login, '');
      const form = new FormData(login);
      try {
        const user = await post('/api/auth/login', {
          username: form.get('username'),
          password: form.get('password'),
        });
        window.location.assign(roleLanding(user.role));
      } catch (error) {
        setError(login, error.message);
      }
    });

    const registration = select('[data-register-form]');
    registration?.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!registration.reportValidity()) return;
      setError(registration, '');
      const form = new FormData(registration);
      try {
        await post('/api/auth/register', {
          username: form.get('username'),
          displayName: form.get('displayName'),
          password: form.get('password'),
        });
        window.location.assign('/login?registered=true');
      } catch (error) {
        setError(registration, error.message);
      }
    });
  };

  const populateSidebar = (units, progress = []) => {
    const nav = select('.unidades-sidebar .sidebar-nav');
    if (!nav) return;
    const percentByUnit = new Map();
    const themesByUnit = new Map();
    units.forEach((unit) => themesByUnit.set(unit.id, unit.temas?.length || 1));
    progress.forEach((item) => {
      const unit = units.find((entry) => entry.temas?.some((tema) => tema.id === item.temaId));
      if (!unit) return;
      percentByUnit.set(unit.id, (percentByUnit.get(unit.id) || 0) + item.porcentaje);
    });
    nav.replaceChildren();
    units.forEach((unit) => {
      const link = create('a', 'sidebar-link unidad-card', `Unidad ${unit.orden}: ${unit.nombre}`);
      link.href = `/estudiar/unidad?unidadId=${unit.id}`;
      link.classList.toggle('active', new URLSearchParams(location.search).get('unidadId') === String(unit.id));
      const info = create('div', 'unidad-info');
      const name = create('span', 'unidad-name', `Unidad ${unit.orden}: ${unit.nombre}`);
      const progressLabel = create('span', 'unidad-progress');
      progressLabel.textContent =
        `PROGRESO: ${Math.round((percentByUnit.get(unit.id) || 0) / themesByUnit.get(unit.id))}%`;
      info.append(name, progressLabel);
      link.replaceChildren(info);
      nav.append(link);
    });
  };

  const populateSidebarWithProgress = async (units, progress, knownUnit, knownThemes) => {
    const themesByUnit = await Promise.all(units.map((unit) => {
      if (unit.id === knownUnit?.id) return Promise.resolve(knownThemes);
      return request(`/api/estudiar/unidades/${unit.id}/temas`);
    }));
    populateSidebar(units.map((unit, index) => ({ ...unit, temas: themesByUnit[index] })), progress);
  };

  const initDashboard = async () => {
    const main = select('.dashboard-content');
    if (!main) return;
    try {
      const units = await request('/api/estudiar/unidades');
      const [progress] = await Promise.all([request('/api/estudiar/progreso')]);
      const themesByUnit = await Promise.all(units.map((unit) =>
        request(`/api/estudiar/unidades/${unit.id}/temas`)));
      const unitsWithThemes = units.map((unit, index) => ({ ...unit, temas: themesByUnit[index] }));
      populateSidebar(unitsWithThemes, progress);

      const progressByTheme = new Map(progress.map((entry) => [entry.temaId, entry]));
      const activity = select('.activity-list', main);
      activity.replaceChildren();
      progress.forEach((entry) => {
        const item = create('div', 'activity-item');
        item.append(create('span', 'activity-icon', '✓'));
        item.append(create('span', '', `${entry.tema} · ${entry.porcentaje}%`));
        activity.append(item);
      });
      if (!activity.children.length) {
        activity.append(create('p', 'activity-empty', 'Aún no tienes temas estudiados. Elige una unidad para comenzar.'));
      }
      const search = select('.dashboard-search-input', main);
      search?.addEventListener('input', () => {
        const term = search.value.trim().toLocaleLowerCase('es');
        let visible = 0;
        all('.activity-item', activity).forEach((item) => {
          item.hidden = !item.textContent.toLocaleLowerCase('es').includes(term);
          if (!item.hidden) visible += 1;
        });
        showStatus(activity, term ? `${visible} tema(s) encontrado(s).` : '');
      });

      const firstUnit = unitsWithThemes[0];
      const firstTheme = firstUnit?.temas[0];
      if (firstTheme) {
        const questions = await request(`/api/estudiar/temas/${firstTheme.id}/preguntas`);
        const question = questions[0];
        if (question) {
          select('.practice-question', main).textContent = question.enunciado;
          select('.practice-options', main).replaceChildren();
          question.opciones.forEach((option, index) => {
            const button = create('button', 'practice-option');
            button.type = 'button';
            button.append(create('span', 'practice-option-letter', String.fromCharCode(97 + index)));
            button.append(create('span', '', option.texto));
            button.addEventListener('click', async () => {
              try {
                const result = await post('/api/jugar/responder', {
                  preguntaId: question.id,
                  opcionId: option.id,
                });
                showStatus(select('.practice-card', main),
                  result.correcta ? '¡Correcto! Ganaste CuyPoints.' : result.explicacion || 'Respuesta incorrecta.',
                  !result.correcta);
                all('.practice-option', main).forEach((item) => { item.disabled = true; });
              } catch (error) {
                showStatus(select('.practice-card', main), error.message, true);
              }
            });
            select('.practice-options', main).append(button);
          });
          const link = select('.practice-btn', main);
          link.href = `/estudiar/cuestionario?unidadId=${firstUnit.id}&temaId=${firstTheme.id}`;
        }
      }
      const marker = progressByTheme.size;
      main.dataset.progressCount = String(marker);
    } catch (error) {
      showStatus(main, error.message, true);
    }
  };

  const initUnit = async () => {
    const main = select('.unidad-content');
    if (!main) return;
    try {
      const { units, unit, themes } = await loadUnitData();
      const progress = await request('/api/estudiar/progreso');
      await populateSidebarWithProgress(units, progress, unit, themes);
      select('.unidad-detail-title', main).textContent = `Unidad ${unit.orden}: ${unit.nombre}`;
      select('.unidad-summary p', main).textContent = unit.descripcion;
      select('.unidad-detail-subtitle', main).replaceChildren();
      const themeSelect = select('[data-topic-select]', main);
      themes.forEach((theme) => {
        const option = create('option', '', theme.nombre);
        option.value = String(theme.id);
        themeSelect.append(option);
      });
      const requestedTheme = new URLSearchParams(location.search).get('temaId');
      if (themes.some((theme) => String(theme.id) === requestedTheme)) themeSelect.value = requestedTheme;
      const updateLinks = () => {
        const themeId = themeSelect.value;
        select('[data-study-quiz]', main).href =
          `/estudiar/cuestionario?unidadId=${unit.id}&temaId=${themeId}`;
        select('[data-study-flashcards]', main).href =
          `/estudiar/fichas?unidadId=${unit.id}&temaId=${themeId}`;
        select('.unidad-detail-subtitle', main).textContent =
          themes.find((theme) => String(theme.id) === themeId)?.nombre || '';
      };
      themeSelect.addEventListener('change', updateLinks);
      updateLinks();
      const unitProgress = progress.filter((entry) => themes.some((theme) => theme.id === entry.temaId));
      select('.unidad-completed-value', main).textContent =
        `${unitProgress.filter((entry) => entry.porcentaje === 100).length}/${themes.length}`;
      all('.sidebar-nav a', main).forEach((link) => {
        link.href = link.href.replace(/\/estudiar\/unidad(?:\?.*)?$/, `/estudiar/unidad?unidadId=${unit.id}`);
      });
    } catch (error) {
      showStatus(main, error.message, true);
    }
  };

  const initQuiz = async () => {
    const main = select('[data-quiz]');
    if (!main) return;
    try {
      const { units, unit, themes, theme } = await loadUnitData();
      await populateSidebarWithProgress(units, await request('/api/estudiar/progreso'), unit, themes);
      const questions = await request(`/api/estudiar/temas/${theme.id}/preguntas`);
      if (!questions.length) throw new Error('Este tema aún no tiene preguntas.');
      const questionText = select('.cuestionario-question-text', main);
      const optionsContainer = select('.cuestionario-options', main);
      const grid = select('.question-grid', main);
      const gridLabel = select('.cuestionario-header .cuestionario-grid-label', main);
      const resultPanel = select('[data-quiz-results]', main);
      const next = select('[data-quiz-next]', main);
      const headerTitle = select('.cuestionario-unit', main);
      const answers = Array(questions.length).fill(null);
      let current = 0;
      headerTitle.textContent = `Unidad ${unit.orden}: ${unit.nombre} · ${theme.nombre}`;
      questionText.tabIndex = -1;
      const optionButtons = questions[0].opciones.map((option) => {
        const button = create('button', 'cuestionario-option');
        button.type = 'button';
        button.setAttribute('role', 'radio');
        button.setAttribute('aria-checked', 'false');
        button.append(create('span', 'cuestionario-option-letter'));
        button.append(create('span'));
        optionsContainer.append(button);
        return button;
      });
      optionsContainer.replaceChildren(...optionButtons);
      grid.replaceChildren();
      const gridButtons = questions.map((_, index) => {
        const button = create('button', 'question-grid-btn');
        button.type = 'button';
        button.textContent = String(index + 1);
        grid.append(button);
        return button;
      });
      const render = () => {
        const question = questions[current];
        questionText.textContent = question.enunciado;
        gridLabel.innerHTML = `<strong>Pregunta ${current + 1}</strong> de ${questions.length}`;
        question.opciones.forEach((option, index) => {
          const button = optionButtons[index];
          button.lastElementChild.textContent = option.texto;
          button.firstElementChild.textContent = String.fromCharCode(97 + index);
          button.disabled = answers[current] !== null;
          button.setAttribute('aria-checked', String(answers[current]?.selectedId === option.id));
          button.classList.toggle('correct', answers[current]?.correcta === true &&
            answers[current]?.selectedId === option.id);
          button.classList.toggle('incorrect', answers[current]?.correcta === false &&
            answers[current]?.selectedId === option.id);
        });
        gridButtons.forEach((button, index) => {
          button.classList.toggle('current', current === index);
          button.classList.toggle('answered', answers[index]?.correcta === true);
          button.classList.toggle('wrong', answers[index]?.correcta === false);
          button.setAttribute('aria-current', current === index ? 'step' : 'false');
        });
        next.textContent = current === questions.length - 1 ? 'Ver resultados' : 'Pregunta Siguiente';
      };
      const finish = async () => {
        const score = answers.filter((answer) => answer?.correcta).length;
        const percentage = Math.round(score / questions.length * 100);
        try {
          await put(`/api/estudiar/temas/${theme.id}/progreso`, { porcentaje: percentage });
        } catch (error) {
          showStatus(main, `Resultado guardado en pantalla, pero no se pudo guardar el progreso: ${error.message}`, true);
        }
        select('[data-quiz-completed]', resultPanel).textContent = `COMPLETASTE: UNIDAD ${unit.orden}`;
        select('[data-quiz-score]', resultPanel).textContent = `Puntuación: ${score} de ${questions.length}`;
        select('[data-quiz-message]', resultPanel).textContent =
          percentage === 100 ? '¡Perfecto! Completaste todas las respuestas correctamente.' : 'Cuestionario completado. Puedes repasar e intentarlo de nuevo.';
        select('.cuestionario-header', main).hidden = true;
        select('.cuestionario-question', main).hidden = true;
        select('.cuestionario-grid', main).hidden = true;
        select('.cuestionario-actions', main).hidden = true;
        resultPanel.hidden = false;
        select('h2', resultPanel).focus();
      };
      const feedback = create('p', 'api-feedback');
      feedback.setAttribute('role', 'status');
      feedback.setAttribute('aria-live', 'polite');
      optionsContainer.after(feedback);
      optionButtons.forEach((button, index) => button.addEventListener('click', async () => {
        const question = questions[current];
        const option = question.opciones[index];
        button.disabled = true;
        try {
          const result = await post('/api/jugar/responder', {
            preguntaId: question.id,
            opcionId: option.id,
          });
          answers[current] = { correcta: result.correcta, selectedId: option.id };
          feedback.textContent = result.correcta ? '¡Correcto! Sumaste 10 CuyPoints.' :
            result.explicacion || 'Respuesta incorrecta.';
          render();
        } catch (error) {
          button.disabled = false;
          showStatus(main, error.message, true);
        }
      }));
      gridButtons.forEach((button, index) => button.addEventListener('click', () => {
        current = index;
        render();
        questionText.focus();
      }));
      next.addEventListener('click', (event) => {
        event.preventDefault();
        if (!answers[current]) {
          feedback.textContent = 'Selecciona una respuesta antes de continuar.';
          optionButtons[0].focus();
          return;
        }
        if (current < questions.length - 1) {
          current += 1;
          render();
          questionText.focus();
        } else {
          finish();
        }
      });
      select('[data-quiz-replay]', resultPanel)?.addEventListener('click', () => {
        answers.fill(null);
        current = 0;
        resultPanel.hidden = true;
        select('.cuestionario-header', main).hidden = false;
        select('.cuestionario-question', main).hidden = false;
        select('.cuestionario-grid', main).hidden = false;
        select('.cuestionario-actions', main).hidden = false;
        render();
        questionText.focus();
      });
      render();
    } catch (error) {
      showStatus(main, error.message, true);
    }
  };

  const initFlashcards = async () => {
    const main = select('.fichas-content');
    if (!main) return;
    try {
      const { units, unit, themes, theme } = await loadUnitData();
      await populateSidebarWithProgress(units, await request('/api/estudiar/progreso'), unit, themes);
      const cards = await request(`/api/estudiar/temas/${theme.id}/fichas`);
      if (!cards.length) throw new Error('Este tema aún no tiene fichas.');
      select('.fichas-unit', main).textContent = `Unidad ${unit.orden}: ${unit.nombre} · ${theme.nombre}`;
      const card = select('.flashcard', main);
      const question = select('.flashcard-question', card);
      const answer = select('.flashcard-answer', card);
      const count = select('[data-flashcard-count]', main);
      const arrows = all('.flashcard-arrow', main);
      const flip = select('.fichas-btn', main);
      const results = select('[data-flashcard-results]', main);
      const answersSeen = Array(cards.length).fill(false);
      let index = 0;
      const render = () => {
        question.textContent = cards[index].frente;
        answer.textContent = cards[index].reverso;
        count.textContent = `Ficha ${index + 1} de ${cards.length}`;
        arrows[0].disabled = index === 0;
        arrows[1].disabled = index === cards.length - 1;
        const flipped = card.classList.contains('flipped');
        select('.flashcard-front', card).setAttribute('aria-hidden', String(flipped));
        select('.flashcard-back', card).setAttribute('aria-hidden', String(!flipped));
        flip.textContent = flipped ? 'Ver pregunta' : 'Voltear ficha';
      };
      const complete = async () => {
        try {
          await put(`/api/estudiar/temas/${theme.id}/progreso`, { porcentaje: 100 });
        } catch (error) {
          showStatus(main, `No se pudo guardar el progreso: ${error.message}`, true);
        }
        select('.study-results-score', results).textContent = `COMPLETASTE: UNIDAD ${unit.orden}`;
        select('.study-results-score + p', results).textContent = `Terminaste de repasar ${cards.length} fichas.`;
        select('.fichas-header', main).hidden = true;
        select('.fichas-card-container', main).hidden = true;
        select('.fichas-nav', main).hidden = true;
        select('.cuestionario-actions', main).hidden = true;
        results.hidden = false;
        select('h2', results).focus();
      };
      const flipCard = async () => {
        card.classList.toggle('flipped');
        if (card.classList.contains('flipped')) answersSeen[index] = true;
        render();
        if (answersSeen.every(Boolean)) await complete();
      };
      flip.addEventListener('click', flipCard);
      card.addEventListener('click', (event) => {
        if (!event.target.closest('button, a')) flipCard();
      });
      card.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          flipCard();
        }
      });
      arrows[0].addEventListener('click', () => {
        index = Math.max(0, index - 1);
        card.classList.remove('flipped');
        render();
      });
      arrows[1].addEventListener('click', () => {
        index = Math.min(cards.length - 1, index + 1);
        card.classList.remove('flipped');
        render();
      });
      select('[data-flashcard-replay]', results)?.addEventListener('click', () => {
        index = 0;
        answersSeen.fill(false);
        card.classList.remove('flipped');
        results.hidden = true;
        select('.fichas-header', main).hidden = false;
        select('.fichas-card-container', main).hidden = false;
        select('.fichas-nav', main).hidden = false;
        select('.cuestionario-actions', main).hidden = false;
        render();
        card.focus();
      });
      render();
    } catch (error) {
      showStatus(main, error.message, true);
    }
  };

  const initAvatarStore = async () => {
    const list = select('.avatar-list');
    const detail = select('.avatar-detail');
    if (!list || !detail) return;
    try {
      const [avatars, account] = await Promise.all([
        request('/api/tienda/avatares'),
        request('/api/auth/me'),
      ]);
      const image = select('.avatar-large', detail);
      const name = select('.avatar-detail-name', detail);
      const price = select('.avatar-detail-price', detail);
      const buy = select('.avatar-buy-btn', detail);
      const status = create('p', 'api-feedback');
      status.setAttribute('role', 'status');
      status.setAttribute('aria-live', 'polite');
      detail.append(status);
      let selected;
      const choose = (avatar, button) => {
        selected = avatar;
        all('.avatar-list-item', list).forEach((item) => {
          item.classList.toggle('selected', item === button);
          item.setAttribute('aria-selected', String(item === button));
        });
        image.replaceChildren();
        const largeImage = create('img', 'avatar-image');
        largeImage.src = avatar.imageUrl;
        largeImage.alt = '';
        image.append(largeImage);
        name.textContent = avatar.nombre;
        price.textContent = `${avatar.precio.toLocaleString('es-CO')} CUYPOINTS`;
        buy.disabled = avatar.adquirido;
        buy.textContent = avatar.adquirido ? 'ADQUIRIDO' : 'PAGAR';
        buy.setAttribute('aria-label', avatar.adquirido ? `${avatar.nombre} ya adquirido` :
          `Comprar ${avatar.nombre} por ${avatar.precio} CuyPoints`);
      };
      list.replaceChildren();
      avatars.forEach((avatar) => {
        const button = create('button', 'avatar-list-item');
        button.type = 'button';
        button.setAttribute('role', 'option');
        button.setAttribute('aria-selected', 'false');
        button.setAttribute('aria-label', `${avatar.nombre}, ${avatar.precio} CuyPoints`);
        const thumb = create('span', 'avatar-thumb avatar-placeholder');
        const thumbImage = create('img', 'avatar-image');
        thumbImage.src = avatar.imageUrl;
        thumbImage.alt = '';
        thumb.append(thumbImage);
        const info = create('span', 'avatar-info');
        info.append(create('span', 'avatar-name', avatar.nombre));
        info.append(create('span', 'avatar-price', `${avatar.precio.toLocaleString('es-CO')} CUYPOINTS`));
        button.append(thumb, info);
        button.addEventListener('click', () => choose(avatar, button));
        list.append(button);
        if (!selected) choose(avatar, button);
      });
      buy.addEventListener('click', async () => {
        if (!selected || selected.adquirido) return;
        buy.disabled = true;
        try {
          await post('/api/tienda/comprar', { avatarId: selected.id });
          selected.adquirido = true;
          buy.textContent = 'ADQUIRIDO';
          status.textContent = `Compraste ${selected.nombre}.`;
          const updated = await request('/api/auth/me');
          all('[data-cuy-points]').forEach((element) => {
            element.textContent = updated.cuypoints.toLocaleString('es-CO');
          });
        } catch (error) {
          status.textContent = error.message;
          status.classList.add('is-error');
          buy.disabled = false;
        }
      });
      all('[data-cuy-points]').forEach((element) => {
        element.textContent = account.cuypoints.toLocaleString('es-CO');
      });
    } catch (error) {
      showStatus(detail, error.message, true);
    }
  };

  const initConversion = async () => {
    const form = select('.convertir-form');
    const input = select('#cantidad');
    if (!form || !input) return;
    try {
      const account = await request('/api/auth/me');
      input.max = String(account.cuypoints);
      input.min = '200';
      select('.convertir-balance-value').textContent = account.cuypoints.toLocaleString('es-CO');
      select('#cantidad-help').textContent = `Saldo disponible: ${account.cuypoints.toLocaleString('es-CO')} CuyPoints. Mínimo: 200.`;
      const status = create('p', 'api-feedback');
      status.setAttribute('role', 'status');
      status.setAttribute('aria-live', 'polite');
      form.append(status);
      all('.convertir-shortcut', form).forEach((button) => {
        button.addEventListener('click', () => {
          input.value = String(Math.min(Number(button.textContent.trim()), account.cuypoints));
          input.focus();
        });
      });
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (!form.reportValidity()) return;
        const amount = Number(input.value);
        if (amount < 200 || amount > account.cuypoints) {
          input.setCustomValidity('Ingresa un monto entre 200 y tu saldo disponible.');
          input.reportValidity();
          input.setCustomValidity('');
          return;
        }
        try {
          const estimate = await post('/api/tienda/conversion', { cuypoints: amount });
          const payment = await post('/api/tienda/pagos', { cuypoints: amount });
          status.classList.remove('is-error');
          status.textContent = `Solicitud ${payment.id} registrada: ${estimate.cuypoints} CuyPoints equivalen a ${estimate.puntosColombia} Puntos Colombia. Estado: ${payment.estado}.`;
        } catch (error) {
          status.textContent = error.message;
          status.classList.add('is-error');
        }
      });
    } catch (error) {
      showStatus(form, error.message, true);
    }
  };

  const initRanking = async () => {
    const list = select('.top10-list');
    if (!list) return;
    try {
      const rankings = await request('/api/ranking');
      list.replaceChildren();
      rankings.slice(0, 10).forEach((entry) => {
        const row = create('div', 'top10-item');
        row.append(create('span', `top10-position ${entry.posicion === 1 ? 'gold' : entry.posicion === 2 ? 'silver' : entry.posicion === 3 ? 'bronze' : ''}`, String(entry.posicion)));
        row.append(create('span', 'top10-name', entry.displayName));
        row.append(create('span', 'top10-score', entry.points.toLocaleString('es-CO')));
        list.append(row);
      });
      if (!rankings.length) list.append(create('p', '', 'Todavía no hay puntuaciones registradas.'));
    } catch (error) {
      showStatus(list.parentElement, error.message, true);
    }
  };

  const initAdmin = async () => {
    const table = select('[data-admin-users]');
    const form = select('[data-admin-create-form]');
    if (!table || !form) return;
    const status = select('[data-admin-status]');
    const loadUsers = async () => {
      const users = await request('/api/admin/users');
      table.replaceChildren();
      users.forEach((user) => {
        const row = create('tr');
        row.append(create('td', '', user.username));
        row.append(create('td', '', user.displayName));
        row.append(create('td', '', user.role));
        table.append(row);
      });
    };
    try {
      await loadUsers();
    } catch (error) {
      status.textContent = error.message;
      status.classList.add('is-error');
    }
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      setError(form, '');
      const data = new FormData(form);
      try {
        await post('/api/admin/users', {
          account: {
            username: data.get('username'),
            displayName: data.get('displayName'),
            password: data.get('password'),
          },
          role: data.get('role'),
        });
        form.reset();
        status.classList.remove('is-error');
        status.textContent = 'Cuenta creada.';
        await loadUsers();
      } catch (error) {
        setError(form, error.message);
      }
    });
  };

  const initPaymentChoices = () => {
    all('.pago-option').forEach((button, index) => {
      button.addEventListener('click', () => {
        all('.pago-option').forEach((option) => {
          option.classList.remove('selected');
          option.setAttribute('aria-checked', 'false');
        });
        button.classList.add('selected');
        button.setAttribute('aria-checked', 'true');
        if (index === 0) {
          showStatus(select('.pago-main'), 'El canje con Puntos Colombia se solicita desde la pantalla de conversión.');
          window.setTimeout(() => window.location.assign('/tienda/convertir'), 700);
        } else {
          window.setTimeout(() => window.location.assign('/tienda/avatar'), 400);
        }
      });
    });
  };

  const initGame = async () => {
    const main = select('.jugar-content');
    if (!main) return;
    const online = location.pathname.includes('/online');
    const unitsNav = select('.jugar-sidebar .sidebar-nav');
    const questionText = select('.jugar-question-text', main);
    const options = all('.jugar-option', main);
    const waiting = select('[data-online-waiting]');
    const mainPanel = select('.jugar-main', main);
    const resultsPanel = select(online ? '[data-online-results]' : '[data-ia-results]', main);
    if (!questionText || !options.length || !mainPanel || !resultsPanel) return;
    questionText.tabIndex = -1;
    let unitQuestions = [];
    let current = 0;
    let answers = [];
    let answered = false;
    try {
      const units = await request('/api/estudiar/unidades');
      const questionSets = await Promise.all(units.map(async (unit) => {
        const themes = await request(`/api/estudiar/unidades/${unit.id}/temas`);
        const perTheme = await Promise.all(themes.map(async (theme) => {
          const questions = await request(`/api/estudiar/temas/${theme.id}/preguntas`);
          return questions.map((question) => ({ ...question, themeId: theme.id, themeName: theme.nombre }));
        }));
        return {
          unit,
          questions: perTheme.flat().map((question) => ({
            ...question,
            unitName: `Unidad ${unit.orden}: ${unit.nombre}`,
          })),
        };
      }));
      const selected = new URLSearchParams(location.search).get('unidadId');
      if (online) {
        unitQuestions = questionSets.flatMap((set) => set.questions);
      } else {
        const navButtons = [];
        const selectedSet = questionSets.find((set) => String(set.unit.id) === selected) || questionSets[0];
        unitsNav.replaceChildren();
        questionSets.forEach((set, index) => {
          const active = set === selectedSet;
          const button = create('button', `jugar-unit-btn${active ? ' active' : ''}`, `UNIDAD ${set.unit.orden}`);
          button.type = 'button';
          button.setAttribute('aria-pressed', String(active));
          button.dataset.unitId = String(set.unit.id);
          navButtons.push(button);
          button.addEventListener('click', () => {
            unitQuestions = set.questions;
            current = 0;
            answers = Array(unitQuestions.length).fill(null);
            navButtons.forEach((item) => {
              item.classList.toggle('active', item === button);
              item.setAttribute('aria-pressed', String(item === button));
            });
            renderQuestion();
            updateStats();
          });
          unitsNav.append(button);
          if (active) {
            unitQuestions = set.questions;
          }
        });
        if (!unitQuestions.length) unitQuestions = questionSets[0]?.questions || [];
      }
      if (!unitQuestions.length) throw new Error('Aún no hay preguntas disponibles para jugar.');
      answers = Array(unitQuestions.length).fill(null);
      const status = create('p', 'api-feedback');
      status.setAttribute('role', 'status');
      status.setAttribute('aria-live', 'polite');
      mainPanel.append(status);
      const next = create('button', 'btn btn-primary btn-lg jugar-next', 'Siguiente pregunta');
      next.type = 'button';
      next.hidden = true;
      mainPanel.append(next);
      const renderQuestion = () => {
        const entry = unitQuestions[current];
        if (!entry) return;
        select('.jugar-unit', main).textContent = entry.unitName;
        questionText.textContent = entry.enunciado;
        options.forEach((button, index) => {
          const answer = entry.opciones[index];
          button.hidden = !answer;
          button.disabled = answers[current] !== null;
          if (!answer) return;
          button.lastElementChild.textContent = answer.texto;
          button.setAttribute('aria-checked', 'false');
          button.classList.remove('correct', 'incorrect', 'selected');
        });
        status.textContent = `Pregunta ${current + 1} de ${unitQuestions.length} · ${entry.themeName}`;
        status.classList.remove('is-error');
        next.hidden = answers[current] === null;
        next.textContent = current === unitQuestions.length - 1 ? 'Ver resultado' : 'Siguiente pregunta';
        answered = false;
      };
      const updateStats = () => {
        const correctCount = answers.filter(Boolean).length;
        const attempted = answers.filter((answer) => answer !== null).length;
        const weakThemes = [...new Set(unitQuestions
          .filter((question, index) => answers[index] === false)
          .map((question) => question.themeName))];
        const points = select('[data-game-points]', main.parentElement);
        const correct = select('[data-game-correct]', main.parentElement);
        const weak = select('[data-game-weak]', main.parentElement);
        if (points) points.textContent = String(correctCount * 10);
        if (correct) correct.textContent = `${correctCount}/${attempted}`;
        if (weak) weak.textContent = weakThemes.length ? weakThemes.join(', ') : 'Sin temas débiles aún';
      };
      const updateProgress = async () => {
        const byTheme = new Map();
        unitQuestions.forEach((question, index) => {
          const currentTheme = byTheme.get(question.themeId) || { count: 0, correct: 0 };
          currentTheme.count += 1;
          if (answers[index]) currentTheme.correct += 1;
          byTheme.set(question.themeId, currentTheme);
        });
        await Promise.all([...byTheme].map(([themeId, value]) =>
          put(`/api/estudiar/temas/${themeId}/progreso`, {
            porcentaje: Math.round(value.correct / value.count * 100),
          })));
      };
      const finish = async (saveProgress = true) => {
        const correctCount = answers.filter(Boolean).length;
        const attemptedCount = answers.filter((answer) => answer !== null).length;
        if (saveProgress) {
          try {
            await updateProgress();
          } catch (error) {
            status.textContent = `Partida terminada, pero no se pudo guardar el progreso: ${error.message}`;
          }
        }
        if (online) {
          select('[data-online-score]', resultsPanel).textContent = `${correctCount * 10} CuyPoints`;
          select('[data-online-answers]', resultsPanel).textContent =
            `Respondiste ${attemptedCount} preguntas; ${correctCount} correctas.`;
        } else {
          select('[data-ia-score]', resultsPanel).textContent = `${correctCount * 10} CuyPoints`;
          select('[data-ia-correct]', resultsPanel).textContent =
            `Respondiste ${attemptedCount} preguntas; ${correctCount} correctas.`;
        }
        mainPanel.hidden = true;
        resultsPanel.hidden = false;
        resultsPanel.querySelector('h2').focus();
      };
      options.forEach((button, index) => button.addEventListener('click', async () => {
        if (answered) return;
        const answer = unitQuestions[current].opciones[index];
        if (!answer) return;
        answered = true;
        button.disabled = true;
        try {
          const result = await post('/api/jugar/responder', {
            preguntaId: unitQuestions[current].id,
            opcionId: answer.id,
          });
          answers[current] = result.correcta;
          button.classList.add(result.correcta ? 'correct' : 'incorrect');
          button.setAttribute('aria-checked', 'true');
          options.forEach((item) => { item.disabled = true; });
          status.textContent = result.correcta
            ? '¡Correcto! Sumaste 10 CuyPoints.'
            : result.explicacion || 'Respuesta incorrecta.';
          next.hidden = false;
          updateStats();
          try {
            const account = await request('/api/auth/me');
            all('[data-cuy-points]').forEach((item) => {
              item.textContent = account.cuypoints.toLocaleString('es-CO');
            });
          } catch (error) {
            status.textContent = `Respuesta guardada. No se pudo actualizar el saldo: ${error.message}`;
          }
        } catch (error) {
          answered = false;
          button.disabled = false;
          status.textContent = error.message;
          status.classList.add('is-error');
        }
      }));
      next.addEventListener('click', async () => {
        if (current < unitQuestions.length - 1) {
          current += 1;
          renderQuestion();
          questionText.focus();
        } else {
          await finish();
        }
      });
      select('.finish-btn', main.parentElement)?.addEventListener('click', () => finish(false));
      const replay = select(online ? '[data-online-replay]' : '[data-ia-replay]', resultsPanel);
      replay?.addEventListener('click', () => {
        current = 0;
        answers = Array(unitQuestions.length).fill(null);
        resultsPanel.hidden = true;
        mainPanel.hidden = false;
        renderQuestion();
        updateStats();
        questionText.focus();
      });

      if (online) {
        if (!waiting) throw new Error('No se encontró el estado de búsqueda de rival.');
        main.hidden = true;
        const waitText = select('p', waiting);
        waitText.textContent = 'Conectando con la cola de partidas...';
        const queue = async () => {
          try {
            const match = await post('/api/jugar/online', {});
            if (match.estado === 'MATCHED') {
              waitText.textContent = `Partida lista contra ${match.oponente}.`;
              select('.jugar-rival-name', main).textContent = match.oponente;
              window.setTimeout(() => {
                waiting.hidden = true;
                main.hidden = false;
                renderQuestion();
                questionText.focus();
              }, 700);
              return;
            }
            waitText.textContent = 'Esperando a otro estudiante. Puedes dejar esta pantalla abierta.';
            window.setTimeout(queue, 4000);
          } catch (error) {
            waitText.textContent = `No se pudo conectar con matchmaking: ${error.message}`;
            const retry = create('button', 'btn btn-primary', 'Intentar de nuevo');
            retry.type = 'button';
            retry.addEventListener('click', () => {
              retry.remove();
              waitText.textContent = 'Conectando con la cola de partidas...';
              queue();
            }, { once: true });
            waiting.append(retry);
          }
        };
        queue();
      } else {
        main.hidden = false;
        renderQuestion();
        updateStats();
      }
    } catch (error) {
      if (waiting) {
        waiting.querySelector('p').textContent = error.message;
      } else {
        showStatus(main, error.message, true);
      }
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    initSession();
    initAuth();
    const page = document.body.dataset.apiPage;
    if (page === 'dashboard') initDashboard();
    if (page === 'unidad') initUnit();
    if (page === 'cuestionario') initQuiz();
    if (page === 'fichas') initFlashcards();
    if (page === 'juego') initGame();
    if (page === 'avatar') initAvatarStore();
    if (page === 'convertir') initConversion();
    if (page === 'ranking') initRanking();
    if (page === 'admin') initAdmin();
    if (page === 'pago') initPaymentChoices();
  });
})();
