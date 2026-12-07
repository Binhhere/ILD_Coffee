// === CREMA AI CHATBOT & REGULATORY LIBRARY ===
function coffeeBeanInlineOrbit() {
  return `
    <div class="crema-inline-orbit-hero" aria-hidden="true">
      <div class="inline-orbit-system">
        <div class="inline-orbit orbit-1">
          <svg class="orbit-svg" viewBox="0 0 100 100">
            <ellipse cx="50" cy="50" rx="46" ry="20" class="orbit-path"/>
          </svg>
          <span class="orbit-dot dot-1"></span>
          <span class="orbit-dot dot-2"></span>
        </div>
        <div class="inline-orbit orbit-2">
          <svg class="orbit-svg" viewBox="0 0 100 100">
            <ellipse cx="50" cy="50" rx="42" ry="22" class="orbit-path"/>
          </svg>
          <span class="orbit-dot dot-1"></span>
          <span class="orbit-dot dot-2"></span>
          <span class="orbit-dot dot-3"></span>
        </div>
        <div class="inline-orbit orbit-3">
          <svg class="orbit-svg" viewBox="0 0 100 100">
            <ellipse cx="50" cy="50" rx="38" ry="18" class="orbit-path"/>
          </svg>
          <span class="orbit-dot dot-1"></span>
          <span class="orbit-dot dot-2"></span>
        </div>
        <div class="inline-core-bean">
          <div class="core-bean-disc">
            ${icon('bean', 'md')}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderCremaComposerForm({ isMobile = false, isDock = false } = {}) {
  const formCls = `${isDock ? 'crema-dock-form' : 'crema-hero-form'} ${isMobile ? 'm-crema-pill-form' : ''} ${cremaPendingAttachments.length ? 'has-attachments' : ''} ${cremaJustUsedVoice && !cremaVoiceEdited ? 'has-voice-review' : ''}`;
  const innerCls = isDock ? 'crema-dock-input-inner' : 'crema-hero-input-inner';
  const plusId = isDock ? 'crema-dock-plus-btn' : 'crema-plus-btn';
  const micId = isDock ? 'crema-dock-mic-btn' : 'crema-mic-btn';
  const attachOpen = !!state.cremaAttachMenuOpen;

  if (isMobile) {
    return `
      <form id="crema-form" class="${formCls}" novalidate>
        <input type="file" id="crema-file-input" accept="image/jpeg,image/png,image/webp" multiple style="display:none">
        <input type="file" id="crema-camera-input" accept="image/jpeg,image/png,image/webp" capture="environment" style="display:none">
        <div id="crema-input-attachments" class="crema-input-attachments ${cremaPendingAttachments.length ? 'has-attachments' : ''}">
          ${renderCremaPendingAttachmentsHtml()}
        </div>
        <div class="m-crema-composer-row">
          <div class="crema-attach-wrap">
            <button
              type="button"
              class="btn icon-btn chat-plus-btn"
              id="${plusId}"
              data-action="toggle-crema-attach-menu"
              aria-label="${esc(S.crema.attachImage)}"
              title="${esc(S.crema.attachImage)}"
              aria-haspopup="true"
              aria-expanded="${attachOpen ? 'true' : 'false'}"
            >
              ${icon('plus', 'sm')}
            </button>
            ${renderCremaAttachPopover(attachOpen)}
          </div>
          <textarea
            name="question"
            id="crema-input"
            class="m-crema-input"
            rows="1"
            maxlength="500"
            enterkeyhint="send"
            placeholder="${esc(S.crema.input)}"
            aria-label="${S.crema.input}"
            autocomplete="off"
            ${state.chatBusy ? 'disabled' : ''}
          ></textarea>
          <button type="button" class="btn icon-btn chat-mic-btn" id="${micId}" data-action="toggle-crema-speech" aria-label="${esc(S.crema.speechMic)}" title="${esc(S.crema.speechMic)}" aria-pressed="false">
            ${icon('mic', 'sm')}
          </button>
          <button type="submit" class="btn primary chat-send-btn" aria-label="${S.crema.send}" ${state.chatBusy ? 'disabled' : ''}>
            ${icon('send', 'sm')}
          </button>
        </div>
      </form>
    `;
  }

  return `
    <form id="crema-form" class="${formCls}" novalidate>
      <div class="${innerCls}">
        <input type="file" id="crema-file-input" accept="image/jpeg,image/png,image/webp" multiple style="display:none">
        <input type="file" id="crema-camera-input" accept="image/jpeg,image/png,image/webp" capture="environment" style="display:none">
        <div id="crema-input-attachments" class="crema-input-attachments ${cremaPendingAttachments.length ? 'has-attachments' : ''}">
          ${renderCremaPendingAttachmentsHtml()}
        </div>
        <input
          type="text"
          name="question"
          id="crema-input"
          maxlength="500"
          placeholder="${S.crema.input}"
          aria-label="${S.crema.input}"
          autocomplete="off"
          ${state.chatBusy ? 'disabled' : ''}
          ${!isDock ? 'autofocus' : ''}
        >
        <div class="${isDock ? 'crema-dock-form-bar' : 'crema-hero-form-bar'} between items-center">
          <div class="crema-form-bar-left row gap8 items-center">
            <div class="crema-attach-wrap">
              <button
                type="button"
                class="btn icon-btn chat-plus-btn"
                id="${plusId}"
                data-action="toggle-crema-attach-menu"
                aria-label="${esc(S.crema.attachImage)}"
                title="${esc(S.crema.attachImage)}"
                aria-haspopup="true"
                aria-expanded="${attachOpen ? 'true' : 'false'}"
              >
                ${icon('plus', 'sm')}
              </button>
              ${renderCremaAttachPopover(attachOpen)}
            </div>
            <span class="crema-input-hint-slot" id="crema-hint-slot" aria-live="polite">
              ${getCremaCurrentHintText()}
            </span>
          </div>
          <div class="crema-form-bar-right row gap8 items-center">
            <button type="button" class="btn icon-btn chat-mic-btn" id="${micId}" data-action="toggle-crema-speech" aria-label="${esc(S.crema.speechMic)}" title="${esc(S.crema.speechMic)}" aria-pressed="false">
              ${icon('mic', 'sm')}
            </button>
            <button type="submit" class="btn primary chat-send-btn" aria-label="${S.crema.send}" ${state.chatBusy ? 'disabled' : ''}>
              ${icon('send')}
            </button>
          </div>
        </div>
      </div>
    </form>
  `;
}

function renderCrema(convIdParam) {
  const u = currentUser();
  if (!u) return '';
  const userName = tx(u.short || u.name) || tr('bạn', 'friend');
  const mobile = typeof isMobileShell === 'function' && isMobileShell();

  // 1. Resolve Active Conversation with strict privacy
  const userConvs = getUserCremaConversations(u.id);
  let activeId = state.cremaActiveConvId;

  // If route parameter was passed (e.g. #chatbot/CONV-001-1)
  if (convIdParam && typeof convIdParam === 'string') {
    const matching = userConvs.find(c => c.id === convIdParam);
    if (matching) {
      activeId = matching.id;
      state.cremaActiveConvId = activeId;
    }
  }

  // Ensure activeId strictly belongs to current user
  if (activeId && !userConvs.some(c => c.id === activeId)) {
    activeId = null;
    state.cremaActiveConvId = null;
  }

  const activeConv = activeId ? userConvs.find(c => c.id === activeId) : null;
  const messages = activeConv ? getCremaMessages(activeConv.id) : [];
  const hasMessages = activeConv && messages.length > 0;
  const isNarrow = typeof window !== 'undefined' && window.innerWidth <= 1024;
  const isSidebarCollapsed = state.cremaSidebarCollapsed == null ? isNarrow : !!state.cremaSidebarCollapsed;

  // Split pinned and recent conversations
  const pinnedConvs = userConvs.filter(c => c.isPinned);
  const recentConvs = userConvs.filter(c => !c.isPinned);

  // P2: Calculate number of active published rule documents in news/regulations
  const newRulesCount = (db.news || []).filter(n =>
    (n.kind === 'rule' || (typeof getArticleKind === 'function' && getArticleKind(n) === 'rule')) &&
    n.status === 'published' &&
    (!n.expires || n.expires >= ENV.businessDate)
  ).length;
  const unresolvedFaqCount = (db.faqs || []).filter(f => !f.resolved).length;

  return `
    <div class="crema-workspace ${isSidebarCollapsed ? 'sidebar-collapsed' : ''} ${hasMessages ? 'has-conversation' : 'is-empty-state'}">
      <div class="crema-sidebar-scrim" data-action="close-crema-sidebar" aria-hidden="${isSidebarCollapsed ? 'true' : 'false'}"></div>
      <!-- 1. LEFT SIDEBAR: CONVERSATION HISTORY & NAVIGATION -->
      <aside id="crema-sidebar" class="crema-left-sidebar" aria-label="${esc(tr('Thanh lịch sử hội thoại', 'Conversation history sidebar'))}" aria-hidden="${isSidebarCollapsed && isNarrow ? 'true' : 'false'}">
        ${mobile ? `
          <div class="m-crema-sidebar-head">
            <strong class="m-crema-sidebar-title">Crema</strong>
            <button type="button" class="m-icon-btn" data-action="close-crema-sidebar" aria-label="${esc(tr('Đóng thanh lịch sử', 'Close history sidebar'))}">${icon('close', 'sm')}</button>
          </div>
        ` : ''}
        <div class="crema-sidebar-top-nav">
          ${!mobile ? `
            <button type="button" class="crema-nav-btn new-chat-btn ${!activeConv ? 'active' : ''}" data-action="new-crema-chat" title="${esc(tr('Bắt đầu cuộc trò chuyện mới', 'Start new conversation'))}">
              <span class="nav-btn-icon text-crema" aria-hidden="true">${icon('plus', 'sm')}</span>
              <span class="nav-btn-text">${tr('Cuộc trò chuyện mới', 'New Chat')}</span>
            </button>
          ` : ''}

          <button type="button" class="crema-nav-btn" data-action="nav-crema-docs" title="${esc(tr('Xem danh mục văn bản quy chế mới tại Bản tin', 'Browse policy updates in News'))}">
            <span class="nav-btn-icon text-muted" aria-hidden="true">${icon('file', 'sm')}</span>
            <span class="nav-btn-text grow text-left">${tr('Văn bản mới', 'New Policies')}</span>
            ${newRulesCount > 0 ? `
              <span class="crema-nav-badge num" title="${esc(tr(`${newRulesCount} văn bản quy định còn hiệu lực`, `${newRulesCount} active policy documents`))}">${newRulesCount}</span>
            ` : ''}
          </button>

          <button type="button" class="crema-nav-btn" data-action="new-named-ticket" title="${esc(tr('Lương, công, bảo hiểm và sự vụ cá nhân được tiếp nhận qua phiếu HR.', 'Payroll, attendance, insurance, and personal requests are handled via HR tickets.'))}">
            <span class="nav-btn-icon text-muted" aria-hidden="true">${icon('ticket', 'sm')}</span>
            <span class="nav-btn-text">${tr('Liên hệ HR', 'Contact HR')}</span>
          </button>

          ${isCremaAdmin(u) ? `
            <button type="button" class="crema-nav-btn" data-action="open-crema-admin" title="${esc(tr('Nạp tài liệu chính sách mới cho Crema AI và xử lý FAQ Backlog', 'Ingest new policies and manage Crema AI FAQ Backlog'))}">
              <span class="nav-btn-icon text-muted" aria-hidden="true">${icon('database', 'sm')}</span>
              <span class="nav-btn-text grow text-left">${tr('Quản trị tri thức &amp; FAQ', 'Knowledge &amp; FAQ Admin')}</span>
              ${unresolvedFaqCount > 0 ? `<span class="crema-nav-badge num" title="${esc(tr(`${unresolvedFaqCount} câu hỏi FAQ chờ bổ sung`, `${unresolvedFaqCount} pending FAQ items`))}">${unresolvedFaqCount}</span>` : ''}
            </button>
          ` : ''}
        </div>

        <div class="crema-sidebar-nav-divider"></div>

        <!-- Scrollable Conversation List -->
        <div class="crema-conv-scrollport" role="list" aria-label="${esc(tr('Danh sách hội thoại', 'Conversations'))}">
          ${userConvs.length === 0 ? `
            <div class="crema-conv-empty muted">${tr('Chưa có hội thoại nào', 'No conversations yet')}</div>
          ` : `
            ${pinnedConvs.length > 0 ? `
              <div class="crema-conv-subgroup-label">${tr('Đã ghim', 'Pinned')}</div>
              <div class="crema-conv-group-items">
                ${pinnedConvs.map(c => renderConvRow(c, activeId)).join('')}
              </div>
            ` : ''}
            ${(pinnedConvs.length > 0 && recentConvs.length > 0) ? `
              <div class="crema-conv-subgroup-label">${tr('Gần đây', 'Recent')}</div>
            ` : ''}
            ${recentConvs.length > 0 ? `
              <div class="crema-conv-group-items">
                ${recentConvs.map(c => renderConvRow(c, activeId)).join('')}
              </div>
            ` : ''}
          `}
        </div>

        ${mobile ? `
          <div class="m-crema-sidebar-foot">
            <div class="m-crema-user-chip">
              ${avatar(u.id, 'sm')}
              <span class="text-truncate">${esc(userName)}</span>
            </div>
            <button type="button" class="m-crema-new-pill" data-action="new-crema-chat">
              ${icon('plus', 'xs')}
              <span>${tr('Cuộc trò chuyện mới', 'New Chat')}</span>
            </button>
          </div>
        ` : ''}
      </aside>

      <!-- 2. RIGHT CANVAS: CHAT EXPERIENCE (EMPTY OR CONVERSATION) -->
      <main class="crema-canvas" aria-label="${esc(tr('Khung hội thoại trợ lý Crema', 'Crema Assistant Chat'))}">
        <header class="crema-canvas-topbar between items-center">
          <div class="row gap12 items-center">
            <button type="button" class="icon-btn sm canvas-sidebar-toggle" data-action="toggle-crema-sidebar" title="${esc(tr('Mở / Đóng thanh bên lịch sử', 'Toggle history sidebar'))}" aria-label="${esc(tr('Thanh bên lịch sử', 'History sidebar'))}">
              ${icon('menu', 'sm')}
            </button>
            <div class="canvas-title-group row gap8 items-center">
              <span class="canvas-bean text-crema" aria-hidden="true">${icon('bean', 'sm')}</span>
              <strong class="canvas-app-name">${S.nav.chatbot}</strong>
            </div>
          </div>
          <button type="button" class="icon-btn sm canvas-new-chat-btn" data-action="new-crema-chat" title="${esc(tr('Cuộc trò chuyện mới', 'New chat'))}" aria-label="${esc(tr('Cuộc trò chuyện mới', 'New chat'))}">
            ${icon('compose', 'sm')}
          </button>
        </header>

        ${!hasMessages ? (mobile ? `
          <!-- A1. MOBILE EMPTY STATE (CLAUDE-FIRST CLEAN + LAZY GEMINI HINTS) -->
          <div class="crema-canvas-body empty-canvas-state m-crema-empty">
            <div class="crema-hero-stage m-crema-hero-claude">
              <div class="crema-hero-brand-stack">
                <div class="crema-hero-orbit-box">
                  ${coffeeBeanInlineOrbit()}
                </div>
                <div class="crema-hero-greeting-copy text-center">
                  <h1 class="crema-greeting-main">${tr(`Chào ${esc(userName)}`, `Hi ${esc(userName)}`)}</h1>
                </div>
              </div>
            </div>

            <div class="crema-empty-bottom">
              <div id="crema-idle-hints" class="crema-idle-hints" aria-hidden="true">
                ${(S.crema.sampleQuestionPills || []).slice(0, 3).map((pill, i) => {
                  const fullQuery = S.crema.sampleQuestions[i] || pill.short;
                  return `
                    <button type="button" class="crema-idle-hint-row" data-action="crema-suggestion" data-index="${i}" style="--hint-delay:${i * 75}ms" title="${esc(fullQuery)}" aria-label="${esc(fullQuery)}">
                      <span class="pill-icon" aria-hidden="true">${icon(pill.icon || 'shield', 'xs')}</span>
                      <span class="pill-text">${esc(pill.short)}</span>
                    </button>
                  `;
                }).join('')}
              </div>

              <div class="crema-bottom-dock m-crema-dock-clean">
                <div class="crema-dock-inner">
                  ${renderCremaComposerForm({ isMobile: true, isDock: true })}
                </div>
              </div>
            </div>
          </div>
        ` : `
          <!-- A2. DESKTOP EMPTY STATE -->
          <div class="crema-canvas-body empty-canvas-state">
            <div class="crema-hero-stage">
              <div class="crema-hero-brand-stack">
                <div class="crema-hero-orbit-box">
                  ${coffeeBeanInlineOrbit()}
                </div>
                <div class="crema-hero-greeting-copy text-center">
                  <h1 class="crema-greeting-main">${tr(`Chào ${esc(userName)}`, `Hi ${esc(userName)}`)}</h1>
                  <p class="crema-greeting-sub">${tr('Bạn cần tra cứu quy định gì?', 'What policy would you like to check?')}</p>
                </div>
              </div>

              <div class="crema-hero-input-wrap">
                ${renderCremaComposerForm({ isMobile: false, isDock: false })}
              </div>

              <div class="crema-suggestion-pills">
                ${(S.crema.sampleQuestionPills || []).map((pill, i) => {
                  const fullQuery = S.crema.sampleQuestions[i] || pill.short;
                  return `
                    <button type="button" class="crema-pill" data-action="crema-suggestion" data-index="${i}" title="${esc(fullQuery)}" aria-label="${esc(fullQuery)}">
                      <span class="pill-icon text-muted" aria-hidden="true">${icon(pill.icon || 'shield', 'xs')}</span>
                      <span class="pill-text">${esc(pill.short)}</span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          </div>
        `) : `
          <!-- B. CONVERSATION STATE: SCROLLABLE CHAT MESSAGES + DOCKED INPUT -->
          <div class="crema-canvas-body conversation-canvas-state">
            <div id="chat-messages" class="crema-messages-scrollport" aria-live="polite">
              <div class="crema-messages-column">
                ${messages.map((m, idx) => chatMessageMarkup(m, idx === messages.length - 1)).join('')}
                ${state.chatBusy ? `
                  <div class="chat-msg assistant-msg brewing-msg" role="status" aria-live="polite">
                    <div class="assistant-author-row row gap8 items-center mb6">
                      <div class="crema-avatar-tiny brewing-spin text-crema" aria-hidden="true">
                        ${icon('bean', 'sm')}
                      </div>
                      <strong class="crema-author-name">${S.nav.chatbot}</strong>
                      <span class="caption muted">${S.crema.brewing}</span>
                    </div>
                    <div class="brewing-dots-wave">
                      <span></span><span></span><span></span>
                    </div>
                  </div>
                ` : ''}
              </div>
            </div>

            <div class="crema-bottom-dock ${mobile ? 'm-crema-dock-clean' : ''}">
              <div class="crema-dock-inner">
                ${renderCremaComposerForm({ isMobile: mobile, isDock: true })}
              </div>
            </div>
          </div>
        `}
      </main>
    </div>
  `;
}

function renderConvRow(conv, activeId) {
  const isActive = conv.id === activeId;
  const isMenuOpen = state.openConvMenuId === conv.id;
  const isRenaming = state.renamingConvId === conv.id;

  return `
    <div class="crema-conv-row ${isActive ? 'is-active' : ''} ${isMenuOpen ? 'menu-open' : ''}" data-conv-id="${conv.id}" role="listitem">
      <!-- Left Hollow Circle Dot -->
      <span class="conv-hollow-circle" aria-hidden="true">
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
          <circle cx="5" cy="5" r="3.75" stroke="currentColor" stroke-width="1.5" />
        </svg>
      </span>

      <!-- Title / Inline Rename Input -->
      ${isRenaming ? `
        <div class="conv-rename-wrap grow">
          <input 
            type="text" 
            class="conv-rename-input" 
            value="${esc(conv.title)}" 
            maxlength="80" 
            autofocus 
            data-action="rename-input" 
            data-id="${conv.id}" 
            aria-label="${esc(tr('Đổi tên cuộc trò chuyện', 'Rename conversation'))}"
          >
        </div>
      ` : `
        <button type="button" class="conv-row-btn grow text-left text-truncate" data-action="open-crema-conv" data-id="${conv.id}" title="${esc(tx(conv.title))}">
          <span class="conv-title text-truncate">${esc(tx(conv.title))}</span>
        </button>
      `}

      <!-- Button ⋯ (visible on hover / focus / mobile touch) -->
      <div class="conv-actions-wrap">
        <button 
          type="button" 
          class="icon-btn xs conv-more-btn" 
          data-action="toggle-crema-conv-menu" 
          data-id="${conv.id}" 
          title="${esc(tr('Tùy chọn cuộc trò chuyện', 'Conversation options'))}" 
          aria-label="${esc(tr('Tùy chọn cuộc trò chuyện', 'Conversation options'))}" 
          aria-haspopup="true" 
          aria-expanded="${isMenuOpen}"
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
            <circle cx="3" cy="8" r="1.5"/>
            <circle cx="8" cy="8" r="1.5"/>
            <circle cx="13" cy="8" r="1.5"/>
          </svg>
        </button>

        <!-- 3-Item Popup Menu -->
        ${isMenuOpen ? `
          <div class="crema-conv-dropdown-menu" role="menu" aria-label="${esc(tr('Tùy chọn hội thoại', 'Conversation menu'))}">
            <!-- 1. Ghim / Bỏ ghim -->
            <button type="button" class="conv-menu-item" role="menuitem" data-action="pin-crema-conv" data-id="${conv.id}">
              <span class="menu-item-icon" aria-hidden="true">${icon('bookmark', 'xs')}</span>
              <span class="menu-item-text grow text-left">${conv.isPinned ? tr('Bỏ ghim', 'Unpin') : tr('Ghim', 'Pin')}</span>
              <span class="menu-item-kbd muted" aria-hidden="true">P</span>
            </button>

            <!-- 2. Đổi tên -->
            <button type="button" class="conv-menu-item" role="menuitem" data-action="start-rename-crema-conv" data-id="${conv.id}">
              <span class="menu-item-icon" aria-hidden="true">${icon('edit', 'xs')}</span>
              <span class="menu-item-text grow text-left">${tr('Đổi tên', 'Rename')}</span>
              <span class="menu-item-kbd muted" aria-hidden="true">R</span>
            </button>

            <div class="conv-menu-divider" role="separator"></div>

            <!-- 3. Xóa (Red text, separated by line) -->
            <button type="button" class="conv-menu-item item-danger" role="menuitem" data-action="confirm-delete-crema-conv" data-id="${conv.id}">
              <span class="menu-item-icon" aria-hidden="true">${icon('trash', 'xs')}</span>
              <span class="menu-item-text grow text-left">${S.common.delete}</span>
              <span class="menu-item-kbd" aria-hidden="true">D</span>
            </button>
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

function chatMessageMarkup(m, isLastMsg = false) {
  if (m.role === 'user') {
    const sessionImgs = (typeof cremaSessionImages !== 'undefined' && cremaSessionImages[m.id]) ? cremaSessionImages[m.id] : [];
    const hasSessionImgs = sessionImgs.length > 0;
    const hasStoredCount = (m.imageCount || 0) > 0;
    const hasText = !!(m.text && String(m.text).trim().length > 0);

    return `
      <div class="chat-msg user-msg">
        <div class="user-bubble">
          ${hasSessionImgs ? `
            <div class="user-msg-attachments mb6">
              ${sessionImgs.map((img, idx) => `
                <button type="button" class="user-msg-thumb-btn" data-action="view-chat-image" data-msg-id="${m.id}" data-idx="${idx}" aria-label="${esc(S.crema.imageModalTitle)}: ${esc(img.name)}" title="${esc(img.name)}">
                  <img src="${img.url}" alt="${esc(img.name)}" class="user-msg-thumb-img">
                </button>
              `).join('')}
            </div>
          ` : (hasStoredCount ? `
            <div class="user-msg-persisted-notice mb6">
              <span class="persisted-notice-icon text-muted" aria-hidden="true">${icon('image', 'xs')}</span>
              <span class="persisted-notice-text">${fmt(S.crema.attachedImagesNotice, { n: m.imageCount })}</span>
            </div>
          ` : '')}
          ${hasText ? `<p class="msg-text">${esc(tx(m.text))}</p>` : ''}
        </div>
      </div>
    `;
  }
  const d = m.doc ? db.documents.find(doc => doc.id === m.doc) : null;
  const c = d?.clauses?.find(cl => cl.id === m.clause);
  const isDocExpired = d ? (d.status === 'expired' || (d.expires && d.expires < ENV.businessDate)) : false;

  let text = m.text;
  if (!m.isRag && m.kind === 'answer' && !c && !isDocExpired) text = S.crema.notCurrent;

  let badgeHtml = '';
  if (m.ragStatus === 'RATE_LIMITED') {
    badgeHtml = `<span class="badge st-amber sm">${icon('alert','xs')} ${tr('Tạm giới hạn tốc độ', 'Rate Limited')}</span>`;
  } else if (m.ragStatus === 'OUT_OF_SCOPE' || (!m.ragStatus && m.kind === 'unknown')) {
    badgeHtml = `<span class="badge neutral sm">${icon('help','xs')} ${tr('Chưa có quy định', 'No Policy Match')}</span>`;
  } else if (m.ragStatus === 'ABSTAINED_VERIFIER') {
    badgeHtml = `<span class="badge st-amber sm">${icon('alert','xs')} ${tr('Chưa xác thực nguồn', 'Unverified Source')}</span>`;
  } else if (m.ragStatus === 'NEEDS_HR_TICKET') {
    badgeHtml = `<span class="badge st-amber sm">${icon('briefcase','xs')} ${tr('Hồ sơ cá nhân · Cần HR', 'Personal Record · HR Needed')}</span>`;
  } else if (m.ragStatus === 'REFUSED_INJECTION') {
    badgeHtml = `<span class="badge st-slate sm">${icon('shield','xs')} ${tr('Yêu cầu bị từ chối', 'Request Refused')}</span>`;
  } else if (m.kind === 'refusal') {
    badgeHtml = `<span class="badge st-amber sm">${icon('briefcase','xs')} ${tr('Cần Phòng Nhân sự', 'HR Support Needed')}</span>`;
  } else if (m.kind === 'sensitive') {
    badgeHtml = `<span class="badge st-slate sm">${icon('lock','xs')} ${tr('Khiếu nại bảo mật', 'Confidential Report')}</span>`;
  }

  const ragCites = Array.isArray(m.citations) ? m.citations : [];
  const showFollowUps = isLastMsg && !state.chatBusy && Array.isArray(m.followUpSuggestions) && m.followUpSuggestions.length > 0;
  const showNamedTicket = m.ragStatus ? ['OUT_OF_SCOPE', 'ABSTAINED_VERIFIER', 'NEEDS_HR_TICKET'].includes(m.ragStatus) : ['refusal', 'unknown'].includes(m.kind);
  const showAnonTicket = m.ragStatus === 'NEEDS_HR_TICKET' || m.kind === 'sensitive';

  return `
    <div class="chat-msg assistant-msg kind-${m.kind || 'answer'}">
      <div class="assistant-author-row row gap8 items-center mb6 wrap">
        <div class="crema-avatar-tiny text-crema" aria-hidden="true">
          ${icon('bean', 'sm')}
        </div>
        <strong class="crema-author-name">${S.nav.chatbot}</strong>
        ${badgeHtml}
        ${m.hasPartialExpiryWarning ? `<span class="badge st-amber sm">${icon('alert','xs')} ${tr('Lưu ý hiệu lực pháp lý', 'Policy validity notice')}</span>` : ''}
      </div>
      <div class="assistant-body">
        <p class="msg-text">${esc(text)}</p>
      </div>
      ${(m.isRag && ragCites.length > 0) ? ragCitationsMarkup(m, ragCites) : ((d && c) ? citationMarkup(d, c, isDocExpired) : '')}
      ${showFollowUps ? `
        <div class="crema-followup-chips mt10" role="group" aria-label="${esc(tr('Gợi ý câu hỏi tiếp theo', 'Follow-up suggestions'))}">
          ${m.followUpSuggestions.map(sug => `
            <button type="button" class="crema-pill crema-followup-chip" data-action="crema-followup" data-query="${esc(sug)}">
              <span class="pill-text">${esc(sug)}</span>
            </button>
          `).join('')}
        </div>
      ` : ''}
      ${(showNamedTicket || showAnonTicket) ? `
        <div class="msg-actions row gap8 wrap mt10">
          ${showNamedTicket ? btn(tr('Tạo phiếu liên hệ HR', 'Create HR Ticket'), 'new-named-ticket', 'ticket', 'ghost sm') : ''}
          ${showAnonTicket ? btn(S.crema.anonymous, 'new-anonymous-ticket', 'lock', 'ghost sm') : ''}
        </div>
      ` : ''}
    </div>
  `;
}

function ragCitationsMarkup(m, ragCites) {
  const openInfo = state.openCremaCitation;
  const activeIdx = (openInfo && openInfo.msgId === m.id) ? Number(openInfo.idx) : -1;
  const activeCit = (activeIdx >= 0 && activeIdx < ragCites.length) ? ragCites[activeIdx] : null;

  return `
    <div class="citation-pills-wrap mt10">
      <div class="citation-pills-row" role="group" aria-label="${esc(tr('Nguồn trích dẫn xác thực', 'Verified citations'))}">
        ${ragCites.map((cit, idx) => {
          const isOpen = idx === activeIdx;
          const labelBase = cit.short_label || cit.display_label || cit.section_code || tr('Nguồn văn bản', 'Policy source');
          const pageSuffix = (cit.page_number != null && !String(labelBase).includes('Trang')) ? (isEn() ? ` · p.${cit.page_number}` : ` · Tr.${cit.page_number}`) : '';
          return `
            <button
              type="button"
              class="citation-pill ${isOpen ? 'is-open' : ''} ${cit.partial_expiry_warning ? 'has-warning' : ''}"
              data-action="toggle-crema-citation"
              data-msg-id="${esc(m.id)}"
              data-idx="${idx}"
              aria-expanded="${isOpen ? 'true' : 'false'}"
              title="${esc(cit.display_label || labelBase)}"
            >
              <span class="citation-pill-icon text-crema" aria-hidden="true">${icon('file', 'xs')}</span>
              <span class="citation-pill-label">${esc(labelBase + pageSuffix)}</span>
            </button>
          `;
        }).join('')}
      </div>
      ${activeCit ? `
        <div class="citation-inline-drawer mt8" role="region" aria-label="${esc(tr('Chi tiết trích dẫn', 'Citation details'))}">
          <div class="between wrap gap8 items-center mb6">
            <strong class="citation-drawer-title">${esc(activeCit.display_label || activeCit.short_label)}</strong>
            ${activeCit.effective_date ? `<span class="caption muted num">${tr('Hiệu lực:', 'Effective:')} ${esc(activeCit.effective_date)}</span>` : ''}
          </div>
          ${isEn() ? `<div class="caption muted mb4">${tr('', 'Original Vietnamese regulation excerpt (verbatim):')}</div>` : ''}
          ${activeCit.verbatim_quote ? `
            <blockquote class="citation-quote-box">“${esc(activeCit.verbatim_quote)}”</blockquote>
          ` : ''}
          ${(activeCit.source_excerpt && activeCit.source_excerpt !== activeCit.verbatim_quote) ? `
            <p class="citation-excerpt-text mt6">${esc(activeCit.source_excerpt)}</p>
          ` : ''}
        </div>
      ` : ''}
    </div>
  `;
}

function citationMarkup(d, c, isDocExpired = false) {
  return `
    <div class="citation-flat mt12 ${isDocExpired ? 'is-expired-source' : ''}">
      <div class="citation-main">
        <div class="citation-code-row row gap8 items-center mb4 wrap">
          <span class="citation-icon text-crema" aria-hidden="true">${icon('file', 'xs')}</span>
          <strong class="citation-code num">${fmt(S.crema.sourceLabel, { clause: tx(c.code), page: c.page })}</strong>
          <span class="citation-filename text-truncate" title="${esc(d.name)}">${esc(d.name)}</span>
          ${isDocExpired ? `
            <span class="badge danger sm chip-doc-expired" title="${esc(tr('Văn bản quy định này đã hết hiệu lực theo thời gian', 'This regulation document has expired'))}">
              ${icon('lock', 'xs')} ${tr('Văn bản này đã hết hiệu lực', 'Document expired')}
            </span>
          ` : ''}
        </div>
        <button type="button" class="citation-clause-link text-link" data-action="read-document" data-id="${d.id}" data-clause="${c.id}">
          <span>${esc(tx(c.title))}</span>
        </button>
      </div>
      <div class="citation-download">
        ${ibtn(S.common.download, 'download-document', 'download', 'sm', `data-id="${d.id}" title="${esc(tr(`Tải tệp PDF ${d.name}`, `Download PDF ${d.name}`))}"`)}
      </div>
    </div>
  `;
}

  /* === CONSTANTS FOR IMAGE ATTACHMENTS === */
  const MAX_CREMA_IMAGES = 3;
  const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB
  const MAX_IMAGE_DIMENSION = 1600; // max length on longest side

  /* === RUNTIME TRANSIENT STATE === */
  let cremaPendingAttachments = [];
  const cremaSessionImages = (typeof window !== 'undefined' && window.cremaSessionImages) ? window.cremaSessionImages : {};
  if (typeof window !== 'undefined') window.cremaSessionImages = cremaSessionImages;
  let cremaJustUsedVoice = false;
  let cremaVoiceEdited = false;

  function isMobileOrTouch() {
    if (typeof window === 'undefined') return false;
    return ('ontouchstart' in window) ||
      (navigator.maxTouchPoints && navigator.maxTouchPoints > 0) ||
      /Android|iPhone|iPad|iPod|webOS|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent || '');
  }

  function getCremaCurrentHintText() {
    if (cremaPendingAttachments.length > 0) {
      return S.crema.imageHint;
    }
    if (cremaJustUsedVoice && !cremaVoiceEdited) {
      return S.crema.speechReviewNote;
    }
    if (isMobileOrTouch() || (typeof isCompactOrTouch === 'function' && isCompactOrTouch())) {
      return '';
    }
    return tr('Nhấn Enter để gửi', 'Press Enter to send');
  }

  let _cremaIdleTimer = null;
  function cancelCremaIdleHints() {
    if (_cremaIdleTimer) {
      clearTimeout(_cremaIdleTimer);
      _cremaIdleTimer = null;
    }
  }

  function hideCremaIdleHints() {
    cancelCremaIdleHints();
    const el = $('#crema-idle-hints');
    if (el) {
      el.classList.remove('is-visible');
      el.setAttribute('aria-hidden', 'true');
    }
  }

  function scheduleCremaIdleHints(delayMs = 2400) {
    cancelCremaIdleHints();
    const el = $('#crema-idle-hints');
    if (!el || state.route !== 'chatbot') return;
    const inp = $('#crema-input');
    const ws = $('.crema-workspace');
    const hasText = !!(inp && (inp.value || '').trim().length > 0);
    const drawerOpen = !!(ws && !ws.classList.contains('sidebar-collapsed'));
    if (hasText || cremaPendingAttachments.length > 0 || state.cremaAttachMenuOpen || drawerOpen || state.chatBusy) {
      hideCremaIdleHints();
      return;
    }
    _cremaIdleTimer = setTimeout(() => {
      _cremaIdleTimer = null;
      const target = $('#crema-idle-hints');
      const curInp = $('#crema-input');
      const curWs = $('.crema-workspace');
      const curHasText = !!(curInp && (curInp.value || '').trim().length > 0);
      const curDrawerOpen = !!(curWs && !curWs.classList.contains('sidebar-collapsed'));
      if (!target || state.route !== 'chatbot' || curHasText || cremaPendingAttachments.length > 0 || state.cremaAttachMenuOpen || curDrawerOpen || state.chatBusy) return;
      target.classList.add('is-visible');
      target.setAttribute('aria-hidden', 'false');
    }, delayMs);
  }

  function toggleCremaSidebarInPlace(forceCollapsed = null) {
    const isNarrow = typeof window !== 'undefined' && window.innerWidth <= 1024;
    const cur = state.cremaSidebarCollapsed == null ? isNarrow : !!state.cremaSidebarCollapsed;
    const next = forceCollapsed == null ? !cur : !!forceCollapsed;
    state.cremaSidebarCollapsed = next;
    const ws = $('.crema-workspace');
    if (!ws) {
      renderPage(true);
      return;
    }
    ws.classList.toggle('sidebar-collapsed', next);
    const scrim = $('.crema-sidebar-scrim', ws);
    const aside = $('#crema-sidebar', ws);
    if (scrim) scrim.setAttribute('aria-hidden', next ? 'true' : 'false');
    if (aside) aside.setAttribute('aria-hidden', (next && isNarrow) ? 'true' : 'false');
    if (!next) hideCremaIdleHints();
    else scheduleCremaIdleHints();
  }

  function toggleCremaAttachInPlace(forceOpen = null) {
    const next = forceOpen == null ? !state.cremaAttachMenuOpen : !!forceOpen;
    state.cremaAttachMenuOpen = next;
    const pop = $('.crema-attach-popover');
    const btn = $('#crema-plus-btn') || $('#crema-dock-plus-btn');
    if (!pop) {
      renderPage(true);
      return;
    }
    pop.classList.toggle('is-open', next);
    pop.setAttribute('aria-hidden', next ? 'false' : 'true');
    if (btn) btn.setAttribute('aria-expanded', next ? 'true' : 'false');
    if (next) hideCremaIdleHints();
    else scheduleCremaIdleHints();
  }

  function renderCremaAttachPopover(isOpen = false) {
    const isTouch = isMobileOrTouch();
    return `
      <div class="crema-attach-popover ${isOpen ? 'is-open' : ''}" role="menu" aria-label="${esc(S.crema.attachImage)}" aria-hidden="${isOpen ? 'false' : 'true'}">
        <button type="button" class="crema-attach-menu-item" role="menuitem" data-action="crema-trigger-upload" title="${esc(S.crema.uploadImage)}">
          <span class="attach-item-icon text-muted" aria-hidden="true">${icon('upload', 'sm')}</span>
          <span class="attach-item-text">${esc(S.crema.uploadImage)}</span>
        </button>
        ${isTouch ? `
          <button type="button" class="crema-attach-menu-item" role="menuitem" data-action="crema-trigger-camera" title="${esc(S.crema.takePhoto)}">
            <span class="attach-item-icon text-muted" aria-hidden="true">${icon('camera', 'sm')}</span>
            <span class="attach-item-text">${esc(S.crema.takePhoto)}</span>
          </button>
        ` : ''}
      </div>
    `;
  }

  function renderCremaPendingAttachmentsHtml() {
    if (!cremaPendingAttachments.length) return '';
    return cremaPendingAttachments.map(att => `
      <div class="crema-thumb-item ${att.isProcessing ? 'is-processing' : ''}" data-id="${att.id}">
        <img src="${att.dataUrl || att.previewUrl}" alt="${esc(att.name)}" class="crema-thumb-img">
        ${att.isProcessing ? `
          <div class="crema-thumb-spinner" title="${esc(S.crema.imageProcessing)}" aria-label="${esc(S.crema.imageProcessing)}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="spin-icon">
              <circle cx="12" cy="12" r="10" stroke-opacity="0.3"></circle>
              <path d="M12 2a10 10 0 0 1 10 10"></path>
            </svg>
          </div>
        ` : `
          <button type="button" class="crema-thumb-remove" data-action="remove-crema-attachment" data-id="${att.id}" aria-label="${esc(tr(`Xóa ảnh ${att.name}`, `Remove image ${att.name}`))}" title="${esc(tr('Xóa ảnh', 'Remove image'))}">
            ${icon('close', 'xs')}
          </button>
        `}
      </div>
    `).join('');
  }

  function updateCremaAttachmentsUi() {
    const container = $('#crema-input-attachments');
    if (container) {
      container.innerHTML = renderCremaPendingAttachmentsHtml();
      container.classList.toggle('has-attachments', cremaPendingAttachments.length > 0);
    }
    const forms = [$('#crema-form')].filter(Boolean);
    forms.forEach(f => {
      f.classList.toggle('has-attachments', cremaPendingAttachments.length > 0);
    });
    if (cremaPendingAttachments.length > 0) hideCremaIdleHints();
    else scheduleCremaIdleHints(2400);
  }

  function updateCremaHintSlot() {
    const slot = $('#crema-hint-slot');
    const forms = [$('#crema-form')].filter(Boolean);
    const input = $('#crema-input');
    const hasText = input && (input.value || '').trim().length > 0;
    const hasImages = cremaPendingAttachments.length > 0;
    const isVoiceReview = cremaJustUsedVoice && !cremaVoiceEdited;

    forms.forEach(f => {
      f.classList.toggle('has-attachments', hasImages);
      f.classList.toggle('has-voice-review', isVoiceReview);
      f.classList.toggle('has-text', hasText);
    });

    if (!slot) return;
    slot.textContent = getCremaCurrentHintText();
  }

  function processImageWithCanvas(file, callback) {
    if (!file) return callback(new Error('No file'));
    if (typeof FileReader === 'undefined' || typeof Image === 'undefined') {
      return callback(null, '');
    }
    const reader = new FileReader();
    reader.onerror = () => callback(new Error('FileReader error'));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => callback(new Error('Image decode error'));
      img.onload = () => {
        let w = img.width;
        let h = img.height;
        const maxDim = MAX_IMAGE_DIMENSION;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        try {
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          // Canvas redraw strips EXIF, GPS, camera metadata completely
          const cleanDataUrl = canvas.toDataURL('image/jpeg', 0.85);
          callback(null, cleanDataUrl, w, h);
        } catch (canvasErr) {
          callback(canvasErr);
        }
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  function handleCremaFiles(files) {
    if (!files || !files.length) return;
    const list = Array.from(files);
    const acceptedTypes = ['image/jpeg', 'image/png', 'image/webp'];

    for (const file of list) {
      if (cremaPendingAttachments.length >= MAX_CREMA_IMAGES) {
        toast(S.crema.imageMaxError, true);
        break;
      }
      const type = (file.type || '').toLowerCase();
      const extMatch = (file.name || '').match(/\.([a-zA-Z0-9]+)$/);
      const ext = extMatch ? extMatch[1].toLowerCase() : '';
      const isAccepted = acceptedTypes.includes(type) || ['jpg', 'jpeg', 'png', 'webp'].includes(ext);

      if (!isAccepted) {
        if (['heic', 'heif'].includes(ext) || type.includes('heic') || type.includes('heif')) {
          toast(S.crema.imageUnreadableError, true);
        } else {
          toast(S.crema.imageFormatError, true);
        }
        continue;
      }

      if (file.size > MAX_IMAGE_SIZE_BYTES) {
        toast(S.crema.imageSizeError, true);
        continue;
      }

      const attachId = 'ATT-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
      let blobUrl = '';
      try {
        blobUrl = URL.createObjectURL(file);
      } catch (e) {}

      const item = {
        id: attachId,
        name: file.name || 'image.jpg',
        size: file.size,
        type: file.type || 'image/jpeg',
        previewUrl: blobUrl,
        dataUrl: null,
        isProcessing: true
      };
      cremaPendingAttachments.push(item);
      updateCremaAttachmentsUi();
      updateCremaHintSlot();

      processImageWithCanvas(file, (err, cleanDataUrl) => {
        item.isProcessing = false;
        if (err || !cleanDataUrl) {
          toast(S.crema.imageUnreadableError, true);
          removeCremaPendingAttachment(attachId);
        } else {
          item.dataUrl = cleanDataUrl;
          updateCremaAttachmentsUi();
          updateCremaHintSlot();
        }
      });
    }
  }

  function removeCremaPendingAttachment(id) {
    const idx = cremaPendingAttachments.findIndex(a => a.id === id);
    if (idx !== -1) {
      const thumbEl = $(`.crema-thumb-item[data-id="${id}"]`);
      const finishRemove = () => {
        const curIdx = cremaPendingAttachments.findIndex(a => a.id === id);
        if (curIdx === -1) return;
        const item = cremaPendingAttachments[curIdx];
        if (item.previewUrl) {
          try { URL.revokeObjectURL(item.previewUrl); } catch (e) {}
        }
        cremaPendingAttachments.splice(curIdx, 1);
        updateCremaAttachmentsUi();
        updateCremaHintSlot();
      };
      if (thumbEl && !isReducedMotion()) {
        thumbEl.classList.add('is-leaving');
        setTimeout(finishRemove, 150);
      } else {
        finishRemove();
      }
    }
  }

  function classifyCrema(question, data = db, attachments = []) {
    const q = normalize(question || '');
    const hasImages = Array.isArray(attachments) && attachments.length > 0;

    if (/quay roi|xuc pham|bat nat|khieu nai|phan biet doi xu|de doa|ung xu/.test(q)) {
      return { kind: 'sensitive', text: S.crema.sensitive };
    }
    const hrQuestion = q.replace(/nang luong|luu luong|dinh luong|thong thuong/g, '');
    if (/\b(luong|thuong)\b|nghi phep|bhxh|bao hiem|phep nam|cham cong|hop dong lao dong/.test(hrQuestion)) {
      return { kind: 'refusal', text: S.crema.refusal };
    }

    let combinedQuery = q;
    let visualObservation = '';

    if (hasImages) {
      const attachNames = attachments.map(a => normalize(a.name || '')).join(' ');
      combinedQuery = (q + ' ' + attachNames).trim();

      const isUnrelated = /\b(con meo|con cho|bong hoa|mon an|xe hoi|du lich|phim anh|tro choi|selfie|bong da|ca si|dien thoai)\b/.test(combinedQuery) && !/ppe|bao ho|pccc|loto|nha thau|an toan|khoa|thoat hiem/.test(combinedQuery);
      if (isUnrelated) {
        return {
          kind: 'unknown',
          confidence: 0.3,
          text: S.crema.imageUnrelatedNotice + ' ' + S.crema.imageMockTag
        };
      }
    }

    let source = null;
    if (/loto|khoa.gan the|khoa.*bao tri|co lap.*nang luong|dong dien|tu dien/.test(combinedQuery)) {
      source = ['ATLD-QD-01', '6.1'];
      visualObservation = tr('Hình ảnh thể hiện khu vực thiết bị / tủ điều khiển có điểm cô lập nguồn năng lượng bảo trì.', 'The image shows an equipment panel / control cabinet area with maintenance energy-isolation points.');
    } else if (/ppe|trang bi bao ho|do bao ho|bao ho ca nhan|mu bao ho|giay bao ho|kinh bao ho|gang tay|bao ho.*phan xuong/.test(combinedQuery)) {
      source = ['ATLD-QD-01', '4.2'];
      visualObservation = tr('Hình ảnh ghi nhận nhân sự làm việc tại phân xưởng sản xuất, khu vực có biển yêu cầu trang bị bảo hộ cá nhân (mũ, giày bảo hộ).', 'The image depicts personnel inside a production workshop where mandatory PPE signage (helmet, safety footwear) applies.');
    } else if (/loi thoat|diem tap trung|bao dong|thoat hiem|so tan|cua thoat/.test(combinedQuery)) {
      source = ['PCCC-QD-02', '3.1'];
      visualObservation = tr('Hình ảnh thể hiện hành lang di chuyển có sơ đồ chỉ dẫn lối thoát nạn và biển báo hướng điểm tập kết an toàn.', 'The image shows an evacuation corridor with emergency exit maps and assembly point signage.');
    } else if (/(lo hoi|kho lanh)/.test(combinedQuery) && /(pccc|chay|kiem tra|an toan|canh bao)/.test(combinedQuery)) {
      source = ['PCCC-QD-02', '5.3'];
      visualObservation = tr('Hình ảnh ghi nhận cụm thiết bị lò hơi / kho lạnh và hệ thống cảm biến cảnh báo kỹ thuật.', 'The image captures boiler / cold-storage equipment along with technical alarm sensors.');
    } else if (/lam viec nong|giay phep.*han|han cat|phat sinh tia lua|han xi/.test(combinedQuery)) {
      source = ['NT-QD-03', '5.4'];
      visualObservation = tr('Hình ảnh ghi nhận khu vực gia công cơ khí, hàn cắt kim loại có phát sinh nhiệt và tia lửa.', 'The image shows a mechanical fabrication / hot-work area involving heat and sparks.');
    } else if (/nha thau/.test(combinedQuery) && /dang ky|ra vao|the|vao nha may|thu tuc/.test(combinedQuery)) {
      source = ['NT-QD-03', '2.4'];
      visualObservation = tr('Hình ảnh thể hiện khu vực cổng kiểm soát an ninh ra vào và bảng hướng dẫn thủ tục thẻ nhà thầu.', 'The image shows the security access gate and contractor badge procedure board.');
    } else if (hasImages) {
      source = ['ATLD-QD-01', '4.2'];
      visualObservation = tr('Hình ảnh ghi nhận không gian phân xưởng sản xuất với hệ thống thiết bị và biển báo an toàn lao động.', 'The image shows a production plant area with machinery and occupational safety signage.');
    }

    const d = source ? activeDocuments(data).find(d => d.id === source[0]) : null;
    const c = d?.clauses.find(c => c.id === source[1]);

    if (c) {
      let responseText = c.text;
      if (hasImages) {
        responseText = tr(
          `${visualObservation}\n\nTheo quy định đối chiếu tại ${c.code} (${d.name}):\n${c.text}\n\n(Lưu ý: Crema chỉ mô tả chi tiết trực quan để tra cứu quy chế, không kết luận hoặc đánh giá tính hợp chuẩn của hình ảnh này) ${S.crema.imageMockTag}`,
          `${visualObservation}\n\nReferenced regulation at ${c.code} (${d.name} — original Vietnamese excerpt):\n${c.text}\n\n(Note: Crema describes visual details strictly to look up internal regulations and does not issue compliance determinations on images.) ${S.crema.imageMockTag}`
        );
      }
      return {
        kind: 'answer',
        confidence: 0.94,
        text: responseText,
        doc: d.id,
        clause: c.id
      };
    }

    return {
      kind: 'unknown',
      confidence: 0.4,
      text: (hasImages ? `${visualObservation}\n\n` : '') + S.crema.unknown + (hasImages ? ` ${S.crema.imageMockTag}` : '')
    };
  }

  let cremaSpeechInstance = null;
  let cremaIsListening = false;
  let cremaSpeechOriginalPlaceholder = '';

  function isSpeechSupported() {
    return typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  function updateSpeechMicUi(listening) {
    const micBtns = [$('#crema-mic-btn'), $('#crema-dock-mic-btn')].filter(Boolean);
    const inputs = [$('#crema-input')].filter(Boolean);
    
    micBtns.forEach(btn => {
      if (listening) {
        btn.classList.add('is-listening');
        btn.setAttribute('aria-pressed', 'true');
      } else {
        btn.classList.remove('is-listening');
        btn.setAttribute('aria-pressed', 'false');
      }
    });
    
    inputs.forEach(inp => {
      if (listening) {
        if (!cremaSpeechOriginalPlaceholder) cremaSpeechOriginalPlaceholder = inp.placeholder;
        inp.placeholder = S.crema.speechListening || 'Đang nghe…';
      } else {
        if (cremaSpeechOriginalPlaceholder) {
          inp.placeholder = cremaSpeechOriginalPlaceholder;
          cremaSpeechOriginalPlaceholder = '';
        }
      }
    });
  }

  function toggleCremaSpeech() {
    if (cremaIsListening) {
      stopCremaSpeech();
    } else {
      startCremaSpeech();
    }
  }

  function startCremaSpeech() {
    if (!isSpeechSupported()) {
      toast(tr('Trình duyệt chưa hỗ trợ Web Speech API.', 'Your browser does not support Web Speech API.'), true);
      return;
    }
    stopCremaSpeech();
    
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    try {
      const rec = new SpeechRec();
      rec.lang = 'vi-VN';
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      
      const input = $('#crema-input');
      const baseText = input ? input.value : '';
      let finalTranscript = '';
      
      rec.onstart = () => {
        cremaIsListening = true;
        updateSpeechMicUi(true);
      };
      
      rec.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += (finalTranscript ? ' ' : '') + transcript.trim();
          } else {
            interim += transcript;
          }
        }
        const combined = (finalTranscript + (interim ? ' ' + interim : '')).trim();
        if (input) {
          input.value = baseText ? (baseText.trim() + ' ' + combined) : combined;
          input.dispatchEvent(new Event('input', { bubbles: true }));
          // Place cursor at the END of sentence (no select all / no blue highlighting)
          input.focus();
          const len = input.value.length;
          try {
            input.setSelectionRange(len, len);
          } catch (e) {}
        }
        cremaJustUsedVoice = true;
        cremaVoiceEdited = false;
        updateCremaHintSlot();
      };
      
      rec.onerror = (event) => {
        console.warn('Speech error:', event.error);
        let errorMsg = S.crema.speechNotAllowed;
        if (event.error === 'not-allowed') {
          errorMsg = S.crema.speechNotAllowed;
        } else if (event.error === 'no-speech') {
          errorMsg = S.crema.speechNoSpeech;
        } else if (event.error === 'network') {
          errorMsg = S.crema.speechNetwork;
        }
        toast(errorMsg, true);
        stopCremaSpeech();
      };
      
      rec.onend = () => {
        stopCremaSpeech();
        const inp = $('#crema-input');
        if (inp) {
          inp.focus();
          const len = inp.value.length;
          try {
            inp.setSelectionRange(len, len);
          } catch (e) {}
        }
        updateCremaHintSlot();
      };
      
      cremaSpeechInstance = rec;
      rec.start();
    } catch (err) {
      console.error('Speech start exception:', err);
      toast(S.crema.speechNotAllowed, true);
      stopCremaSpeech();
    }
  }

  function stopCremaSpeech() {
    if (cremaSpeechInstance) {
      try {
        cremaSpeechInstance.stop();
      } catch (e) {}
      cremaSpeechInstance = null;
    }
    cremaIsListening = false;
    updateSpeechMicUi(false);
  }

  function mapRagStatusToKind(ragStatus) {
    if (ragStatus === 'ANSWERED') return 'answer';
    if (ragStatus === 'NEEDS_HR_TICKET' || ragStatus === 'REFUSED_INJECTION') return 'refusal';
    return 'unknown';
  }

  function recordLocalFaqFallback(q) {
    const key = normalize(q || 'tra cuu hinh anh');
    const existing = db.faqs.find(f => f.key === key);
    if (existing) {
      existing.count++;
      existing.resolved = false;
      existing.date = ENV.businessDate;
    } else {
      db.faqs.unshift({
        id: uid('F'),
        question: q || tr('Tra cứu an toàn từ hình ảnh', 'Image-based safety lookup'),
        key,
        count: 1,
        resolved: false,
        date: ENV.businessDate
      });
    }
  }

  function askCrema(question) {
    stopCremaSpeech();
    const u = currentUser();
    const q = String(question || '').trim();
    const attached = [...cremaPendingAttachments];

    if (!u || state.chatBusy) return;
    if (!q && attached.length === 0) return toast(S.common.required, true);
    if (q && !validText(q, 1, 500)) return toast(S.common.required, true);
    if (attached.some(a => a.isProcessing)) {
      return toast(S.crema.imageProcessing, true);
    }

    // Clear composer attachments and reset voice status
    cremaPendingAttachments = [];
    cremaJustUsedVoice = false;
    cremaVoiceEdited = false;
    state.cremaAttachMenuOpen = false;
    state.openCremaCitation = null;

    // 1. Resolve or create conversation
    let conv = state.cremaActiveConvId ? getCremaConversation(state.cremaActiveConvId, u.id) : null;
    if (!conv) {
      const firstTitle = q ? generateConvTitle(q) : tr('Tra cứu hình ảnh an toàn', 'Safety image lookup');
      conv = createCremaConversation(u.id, firstTitle);
      state.cremaActiveConvId = conv.id;
      try {
        if (location.hash !== '#chatbot/' + conv.id) {
          history.replaceState(null, '', '#chatbot/' + conv.id);
        }
      } catch {}
    }

    // Build history from existing turns in this conversation BEFORE appending current userMsg
    const priorMsgs = getCremaMessages(conv.id).slice(-4);
    const historyPayload = priorMsgs
      .filter(pm => pm && pm.text && String(pm.text).trim())
      .map(pm => ({
        role: pm.role === 'user' ? 'user' : 'assistant',
        content: String(pm.text).trim()
      }));

    // 2. Save user message to database
    const userMsg = saveCremaMessage(conv.id, 'user', q, {
      imageCount: attached.length
    });

    // Store transient images in session memory (never in localStorage/DB!)
    if (userMsg && attached.length > 0) {
      cremaSessionImages[userMsg.id] = attached.map(a => ({
        name: a.name,
        url: a.dataUrl || a.previewUrl
      }));
    }

    state.chatBusy = true;
    persist();
    renderPage(true);
    scrollChat();

    const guard = epoch;
    const convId = conv.id;
    const useLiveBackend = typeof fetch === 'function' && ENV.cremaApiBase && (typeof location === 'undefined' || location.protocol !== 'file:');

    if (!useLiveBackend) {
      later(() => {
        if (guard !== epoch || state.userId !== u.id || !db) return;
        const result = classifyCrema(q, db, attached);
        if (result.kind === 'unknown') recordLocalFaqFallback(q);
        saveCremaMessage(convId, 'assistant', result.text, {
          doc: result.doc || null,
          clause: result.clause || null,
          kind: result.kind || 'answer'
        });
        state.chatBusy = false;
        persist();
        if (state.route === 'chatbot') {
          renderPage(true);
          scrollChat();
        }
      }, 600);
      return;
    }

    const queryText = q || (tr('Tra cứu quy định an toàn: ', 'Safety policy lookup: ') + attached.map(a => a.name).join(', '));
    fetch(`${ENV.cremaApiBase}/chat`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: queryText, history: historyPayload })
    })
      .then(async (resp) => {
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok) {
          const fallbackRateMsg = tr('Bạn đang gửi yêu cầu quá nhanh để chống spam. Vui lòng đợi 1 phút rồi thử lại nhé.', 'Too many requests sent. Please wait 1 minute and try again.');
          const msg = data?.detail || data?.error || (resp.status === 429 ? fallbackRateMsg : tr(`Máy chủ Crema AI trả về mã ${resp.status}.`, `Crema AI server returned HTTP ${resp.status}.`));
          const err = new Error(msg);
          err.status = resp.status;
          throw err;
        }
        return data;
      })
      .then((data) => {
        if (guard !== epoch || state.userId !== u.id || !db) return;
        const kind = mapRagStatusToKind(data.status);
        if (['OUT_OF_SCOPE', 'ABSTAINED_VERIFIER'].includes(data.status)) {
          recordLocalFaqFallback(q);
        }
        saveCremaMessage(convId, 'assistant', data.answer || S.crema.unknown, {
          isRag: true,
          ragStatus: data.status || 'ANSWERED',
          kind,
          citations: Array.isArray(data.citations) ? data.citations : [],
          followUpSuggestions: Array.isArray(data.follow_up_suggestions) ? data.follow_up_suggestions : [],
          hasPartialExpiryWarning: !!data.has_partial_expiry_warning,
          modelUsed: data.model_used || ''
        });
      })
      .catch((err) => {
        if (guard !== epoch || state.userId !== u.id || !db) return;
        const isRateLimited = Number(err && err.status) === 429;
        if (isRateLimited) {
          const errMsg = (err && err.message) ? err.message : tr('Bạn đang gửi yêu cầu quá nhanh. Vui lòng đợi 1 phút rồi thử lại.', 'Rate limit reached. Please wait 1 minute before retrying.');
          toast(errMsg, true);
          saveCremaMessage(convId, 'assistant', errMsg, {
            isRag: true,
            ragStatus: 'RATE_LIMITED',
            kind: 'warning',
            citations: [],
            followUpSuggestions: []
          });
          return;
        }
        // Fallback seamlessly to local knowledge classifier when server/network is unavailable
        const result = classifyCrema(q, db, attached);
        if (result.kind === 'unknown') recordLocalFaqFallback(q);
        saveCremaMessage(convId, 'assistant', result.text, {
          doc: result.doc || null,
          clause: result.clause || null,
          kind: result.kind || 'answer',
          offlineFallback: true
        });
      })
      .finally(() => {
        if (guard !== epoch || state.userId !== u.id) return;
        state.chatBusy = false;
        persist();
        if (state.route === 'chatbot') {
          renderPage(true);
          scrollChat();
        }
      });
  }
  function scrollChat() {const el=$('#chat-messages');if(el)el.scrollTop=el.scrollHeight;}
  function loadCremaAdminData(showToast = false) {
    const u = currentUser();
    if (!isCremaAdmin(u)) return Promise.resolve(null);
    if (typeof fetch !== 'function' || !ENV.cremaApiBase || (typeof location !== 'undefined' && location.protocol === 'file:')) {
      if (showToast) toast(tr('Đang ở chế độ tĩnh cục bộ, dùng dữ liệu mẫu.', 'Running in static local mode using sample data.'), true);
      return Promise.resolve(null);
    }
    return Promise.all([
      fetch(`${ENV.cremaApiBase}/health`, { credentials: 'same-origin' }).then(r => r.ok ? r.json() : null).catch(() => null),
      fetch(`${ENV.cremaApiBase}/backlog`, { credentials: 'same-origin' }).then(async r => {
        if (r.ok) return { ok: true, data: await r.json() };
        const err = await r.json().catch(() => ({}));
        return { ok: false, status: r.status, detail: err?.detail || err?.error || '' };
      }).catch(() => null)
    ]).then(([health, backlogRes]) => {
      if (health) state.cremaBackendHealth = health;
      if (backlogRes && backlogRes.ok) {
        state.cremaBackendBacklog = backlogRes.data;
        state.cremaBacklogError = '';
        if (showToast) toast(tr('Đã tải FAQ Backlog thực tế (đã khử PII, k >= 3)', 'Loaded live FAQ Backlog (PII-scrubbed, k >= 3)'));
      } else if (backlogRes && !backlogRes.ok) {
        state.cremaBacklogError = backlogRes.detail || tr(`Không thể tải FAQ Backlog (${backlogRes.status}).`, `Unable to load FAQ Backlog (${backlogRes.status}).`);
        if (showToast) toast(state.cremaBacklogError, true);
      }
      if (state.route === 'crema-admin') renderPage(true);
      return { health, backlogRes };
    });
  }

  function resolveFaq(id) {
    if(!isCremaAdmin(currentUser()))return toast(S.common.denied,true);
    const f=db.faqs.find(f=>f.id===id);
    if(!f)return;
    f.resolved=true;
    f.resolvedBy=state.userId;
    f.resolvedOn=ENV.businessDate;
    persist();
    renderPage(true);
    toast(S.crema.resolved);
  }
  function submitCremaIngest(form) {
    const u = currentUser();
    if (!isCremaAdmin(u)) return toast(S.common.denied, true);
    const fd = new FormData(form);
    const docCode = String(fd.get('docCode') || '').trim().toUpperCase();
    const docTitle = String(fd.get('docTitle') || '').trim();
    const dept = String(fd.get('dept') || 'HSE').trim();
    const effective = String(fd.get('effective') || ENV.businessDate).trim();
    const expires = String(fd.get('expires') || '2027-12-31').trim();
    const clauseTitle = String(fd.get('clauseTitle') || 'Quy định chung').trim();
    const clauseText = String(fd.get('clauseText') || '').trim();
    const fileInput = $('#ingestFile');
    const chosenFile = fileInput?.files?.[0];
    const msgEl = $('#ingestMsg');

    const hasRealFile = !!chosenFile;
    if (!hasRealFile && (!docCode || !docTitle || !clauseText)) {
      const err = tr('Vui lòng chọn tệp tài liệu (.pdf/.docx/.md/.txt) hoặc nhập Mã văn bản, Tiêu đề và Nội dung điều khoản.', 'Please attach a document (.pdf/.docx/.md/.txt) or fill in Doc Code, Title, and Clause content.');
      if (msgEl) { msgEl.style.display = 'block'; msgEl.textContent = err; }
      return toast(err, true);
    }
    if (!hasRealFile && expires < effective) {
      const err = tr('Ngày hết hiệu lực phải lớn hơn hoặc bằng ngày bắt đầu hiệu lực.', 'Expiration date must be on or after the effective date.');
      if (msgEl) { msgEl.style.display = 'block'; msgEl.textContent = err; }
      return toast(err, true);
    }

    const useLiveBackend = typeof fetch === 'function' && ENV.cremaApiBase && (typeof location === 'undefined' || location.protocol !== 'file:');
    if (useLiveBackend && typeof FormData === 'function') {
      const uploadFd = new FormData();
      if (hasRealFile) {
        uploadFd.append('file', chosenFile, chosenFile.name);
      } else {
        const mdContent = `# ${docTitle} (${docCode})\n\nHiệu lực: ${effective} – ${expires} | Khối: ${dept}\n\n## 1.1 ${clauseTitle}\n\n${clauseText}\n`;
        const blob = new Blob([mdContent], { type: 'text/markdown;charset=utf-8' });
        uploadFd.append('file', blob, `${docCode.toLowerCase().replace(/[^a-z0-9_-]+/g, '_')}.md`);
      }
      if (msgEl) { msgEl.style.display = 'block'; msgEl.textContent = tr('Đang lập chỉ mục vector và nạp tài liệu vào Crema AI…', 'Indexing vectors and ingesting document into Crema AI…'); }
      fetch(`${ENV.cremaApiBase}/ingest`, {
        method: 'POST',
        credentials: 'same-origin',
        body: uploadFd
      })
        .then(async (resp) => {
          const data = await resp.json().catch(() => ({}));
          if (!resp.ok) throw new Error(data?.detail || data?.error || tr(`Lỗi nạp tài liệu (${resp.status}).`, `Document ingest failed (${resp.status}).`));
          return data;
        })
        .then((data) => {
          state.lastIngestFeedback = tr(`Thành công: Đã nạp "${data.doc_title}" (${data.doc_id}, +${data.chunks_added} chunks · tổng ${data.total_chunks} chunks) vào Crema AI.`, `Success: Ingested "${data.doc_title}" (${data.doc_id}, +${data.chunks_added} chunks · ${data.total_chunks} total) into Crema AI.`);
          toast(tr(`Đã nạp nóng ${data.doc_id} vào kho tri thức Crema AI`, `Hot-ingested ${data.doc_id} into Crema AI`));
          loadCremaAdminData(false);
          renderPage(true);
        })
        .catch((err) => {
          const errMsg = err?.message || tr('Không thể nạp tài liệu vào máy chủ Crema AI.', 'Unable to ingest document into Crema AI server.');
          state.lastIngestFeedback = errMsg;
          if (msgEl) { msgEl.style.display = 'block'; msgEl.textContent = errMsg; }
          toast(errMsg, true);
        });
      return;
    }

    if ((db.documents || []).some(d => d.id === docCode)) {
      const err = tr(`Mã văn bản ${docCode} đã tồn tại trong Kho tri thức.`, `Document code ${docCode} already exists in Knowledge Base.`);
      if (msgEl) { msgEl.style.display = 'block'; msgEl.textContent = err; }
      return toast(err, true);
    }

    const fileName = chosenFile ? chosenFile.name : `${docCode}_${normalize(docTitle).replace(/[^a-z0-9]+/g, '_')}.pdf`;
    const newDoc = {
      id: docCode,
      title: docTitle,
      name: fileName,
      dept,
      effective,
      expires,
      pages: 1,
      simulatedUpload: true,
      uploadedBy: u.id,
      clauses: [{ id: '1.1', code: 'Điều 1.1', title: clauseTitle, page: 1, text: clauseText }]
    };
    db.documents.unshift(newDoc);
    persist();
    state.lastIngestFeedback = tr(`Thành công: Đã nạp "${docTitle}" (${docCode}, +1 đoạn quy chuẩn · ${fileName}) và kích hoạt trích dẫn cho Crema AI.`, `Success: Ingested "${docTitle}" (${docCode}, +1 clause · ${fileName}) and enabled citations.`);
    toast(tr(`Đã nạp nóng ${docCode} vào kho tri thức Crema AI`, `Ingested ${docCode} into Crema AI`));
    renderPage(true);
  }
  function ingestPresetDoc() {
    const u = currentUser();
    if (!isCremaAdmin(u)) return toast(S.common.denied, true);
    const useLiveBackend = typeof fetch === 'function' && ENV.cremaApiBase && (typeof location === 'undefined' || location.protocol !== 'file:');
    if (useLiveBackend) {
      const msgEl = $('#ingestMsg');
      if (msgEl) { msgEl.style.display = 'block'; msgEl.textContent = tr('Đang nạp tài liệu mẫu extra_05 vào Crema AI…', 'Loading sample document extra_05 into Crema AI…'); }
      fetch(`${ENV.cremaApiBase}/ingest?preset=extra_05`, {
        method: 'POST',
        credentials: 'same-origin'
      })
        .then(async (resp) => {
          const data = await resp.json().catch(() => ({}));
          if (!resp.ok) throw new Error(data?.detail || data?.error || tr(`Lỗi nạp tài liệu mẫu (${resp.status}).`, `Preset ingest failed (${resp.status}).`));
          return data;
        })
        .then((data) => {
          state.lastIngestFeedback = tr(`Thành công: Đã nạp nhanh "${data.doc_title}" (+${data.chunks_added} chunks · tổng ${data.total_chunks} chunks) vào Crema AI.`, `Success: Quick-loaded "${data.doc_title}" (+${data.chunks_added} chunks · ${data.total_chunks} total).`);
          toast(tr(`Đã nạp nóng ${data.doc_id} vào kho tri thức Crema AI`, `Hot-ingested ${data.doc_id} into Crema AI`));
          loadCremaAdminData(false);
          renderPage(true);
        })
        .catch((err) => {
          const errMsg = err?.message || tr('Không thể nạp tài liệu mẫu vào máy chủ Crema AI.', 'Unable to ingest preset document.');
          state.lastIngestFeedback = errMsg;
          if (msgEl) { msgEl.style.display = 'block'; msgEl.textContent = errMsg; }
          toast(errMsg, true);
        });
      return;
    }
    const presetId = 'NT-QD-05';
    if ((db.documents || []).some(d => d.id === presetId)) {
      state.lastIngestFeedback = tr(`Tài liệu mẫu ${presetId} (Sổ tay An toàn Nhà thầu Không gian kín) đã được nạp trước đó.`, `Preset document ${presetId} has already been ingested.`);
      toast(tr(`Tài liệu ${presetId} đã có trong kho tri thức`, `Document ${presetId} is already in Knowledge Base`));
      renderPage(true);
      return;
    }
    db.documents.unshift({
      id: presetId,
      title: 'Sổ tay An toàn Nhà thầu — Không gian kín & Khí O2',
      name: 'extra_05_So_tay_An_toan_Nha_thau_Khong_gian_kin.pdf',
      dept: 'HSE',
      effective: ENV.businessDate,
      expires: '2027-12-31',
      pages: 1,
      simulatedUpload: true,
      uploadedBy: u.id,
      clauses: [
        {
          id: '2.1',
          code: 'Điều 2.1',
          title: 'Ngưỡng nồng độ khí Oxy (O2) an toàn trong không gian kín',
          page: 1,
          text: 'Trước khi nhà thầu bước vào bồn chứa hoặc khu vực không gian kín, đội HSE phải đo kiểm nồng độ khí Oxy (O2) đạt mức an toàn từ 19,5% đến 23,5% và duy trì thông gió liên tục.'
        }
      ]
    });
    persist();
    state.lastIngestFeedback = tr(`Thành công: Đã nạp nhanh ${presetId} — Sổ tay An toàn Nhà thầu (+1 điều khoản chuẩn · sẵn sàng nhúng RAG).`, `Success: Quick-loaded ${presetId} — Contractor Safety Handbook (+1 clause ready for RAG).`);
    toast(tr('Đã nạp nhanh tài liệu mẫu NT-QD-05 vào kho tri thức', 'Quick-loaded sample policy NT-QD-05'));
    renderPage(true);
  }
  function renderCremaAdminPage() {
    const u = currentUser();
    if (!isCremaAdmin(u)) {
      toast(S.common.denied, true);
      go('chatbot');
      return '';
    }
    const allDocs = db.documents || [];
    const activeDocs = allDocs.filter(d => docStatus(d) === 'valid');
    const expiredDocs = allDocs.filter(d => docStatus(d) === 'expired');
    const totalClauses = allDocs.reduce((sum, d) => sum + (d.clauses?.length || 0), 0);
    const health = state.cremaBackendHealth || null;
    const liveBacklog = state.cremaBackendBacklog || null;
    const allFaqs = liveBacklog && Array.isArray(liveBacklog.items)
      ? liveBacklog.items.map((it, i) => ({
          id: it.topic_key || `RAG-${i}`,
          question: it.scrubbed_question,
          count: it.hit_count,
          date: it.asked_date,
          resolved: false,
          fromServer: true
        }))
      : (db.faqs || []);
    const unresolvedFaqs = allFaqs.filter(f => !f.resolved);
    const kAnonMin = liveBacklog?.k_anonymity_min_hits || health?.k_anonymity_min_hits || 3;
    const kAnonFaqs = allFaqs.filter(f => f.count >= kAnonMin && !f.resolved);
    const faqFilter = state.faqBacklogFilter || 'pending';
    const shownFaqs = faqFilter === 'all' ? allFaqs : (faqFilter === 'kanon' ? kAnonFaqs : unresolvedFaqs);
    const statusLine = health
      ? tr(
          `Máy chủ RAG sẵn sàng · ${health.total_documents} tài liệu (${health.total_chunks} chunks) · Model ${health.generation_model} · Ngưỡng cos ≥ ${health.tau_cosine_reject}`,
          `RAG Server Ready · ${health.total_documents} docs (${health.total_chunks} chunks) · Model ${health.generation_model} · Cos ≥ ${health.tau_cosine_reject}`
        )
      : tr(
          `Sẵn sàng · ${activeDocs.length} tài liệu hiệu lực (${totalClauses} điều khoản) · ${expiredDocs.length} lưu trữ · Ngưỡng cos ≥ 0.69`,
          `Ready · ${activeDocs.length} active docs (${totalClauses} clauses) · ${expiredDocs.length} archived · Cos ≥ 0.69`
        );

    if (isMobileShell()) {
      return `
        <div class="m-page m-crema-admin">
          ${mSubpageHeader({
            title: tr('Quản trị tri thức', 'Knowledge Admin'),
            fallback: 'chatbot',
            rightHtml: `<button type="button" class="m-icon-btn" data-action="open-library" aria-label="${esc(tr('Thư viện quy chế', 'Policy Library'))}">${icon('book', 'sm')}</button>`
          })}
          <div class="m-sub-body">
            <div class="m-kpi-strip">
              <div class="m-kpi-cell">
                <span class="m-kpi-val num is-success">${health ? health.total_documents : activeDocs.length}</span>
                <span class="m-kpi-lbl">${tr('Văn bản bật', 'Active Docs')}</span>
              </div>
              <div class="m-kpi-cell">
                <span class="m-kpi-val num">${health ? health.total_chunks : totalClauses}</span>
                <span class="m-kpi-lbl">${health ? tr('Mục tri thức', 'Chunks') : tr('Điều khoản', 'Clauses')}</span>
              </div>
              <div class="m-kpi-cell">
                <span class="m-kpi-val num">${unresolvedFaqs.length}</span>
                <span class="m-kpi-lbl">${tr('FAQ chờ', 'Open FAQ')}</span>
              </div>
            </div>
            <div class="m-pad"><div class="notice">
              <strong>${tr('Kho tri thức:', 'Knowledge Base:')}</strong> ${health ? esc(statusLine) : tr(`Sẵn sàng · ${activeDocs.length} văn bản đang kích hoạt`, `Ready · ${activeDocs.length} active policies`)}
            </div></div>
            <div class="crema-admin-grid mb16">
              <section class="panel panel-pad">
                <h3 class="row gap8 items-center" style="margin:0 0 10px">${icon('upload','sm')}<span>${tr('Nạp tài liệu mới', 'Ingest Policy Document')}</span></h3>
                <form id="crema-ingest-form" class="stack gap12" novalidate>
                  <div class="field">
                    <label for="ingest-doc-id">${tr('Mã tài liệu *', 'Document ID *')}</label>
                    <input type="text" id="ingest-doc-id" name="doc_id" placeholder="ATLD-QD-09" required maxlength="32">
                  </div>
                  <div class="field">
                    <label for="ingest-doc-title">${tr('Tên văn bản *', 'Document Title *')}</label>
                    <input type="text" id="ingest-doc-title" name="title" placeholder="${esc(tr('VD: Quy định An toàn Nồi hơi 2026', 'e.g. Boiler Safety Regulation 2026'))}" required maxlength="160">
                  </div>
                  <div class="field">
                    <label for="ingest-effective">${tr('Ngày hiệu lực', 'Effective Date')}</label>
                    <input type="date" id="ingest-effective" name="effective_date" value="${ENV.businessDate}">
                  </div>
                  <div class="field">
                    <label for="ingest-expires">${tr('Ngày hết hạn', 'Expiration Date')}</label>
                    <input type="date" id="ingest-expires" name="expires_date" value="2027-12-31">
                  </div>
                  <div class="field">
                    <label for="ingest-text">${tr('Nội dung văn bản *', 'Document Content *')}</label>
                    <textarea id="ingest-text" name="text" rows="5" placeholder="${esc(tr('Dán toàn văn hoặc chọn tệp TXT/MD...', 'Paste text or choose TXT/MD file...'))}" required></textarea>
                  </div>
                  <div class="field">
                    <label for="ingest-file">${tr('Hoặc chọn tệp (.txt, .md)', 'Or attach file (.txt, .md)')}</label>
                    <input type="file" id="ingest-file" name="file" accept=".txt,.md,text/plain,text/markdown">
                  </div>
                  <button type="submit" class="btn primary wide" ${state.cremaIngestBusy ? 'disabled' : ''}>
                    ${icon('upload','sm')} ${state.cremaIngestBusy ? tr('Đang lập chỉ mục...', 'Indexing...') : tr('Nạp vào Crema AI', 'Ingest into Crema AI')}
                  </button>
                </form>
              </section>
              <section class="panel panel-pad">
                <h3 style="margin:0 0 12px">${icon('inbox','sm')} ${tr(`FAQ chưa giải quyết (${unresolvedFaqs.length})`, `Unresolved FAQs (${unresolvedFaqs.length})`)}</h3>
                ${unresolvedFaqs.length ? `<div class="stack gap8">${unresolvedFaqs.map(f => `
                  <div class="faq-backlog-item" style="border:1px solid var(--line);border-radius:10px;padding:10px 12px;background:var(--surface)">
                    <div class="between gap8 items-center mb8">
                      <span class="badge st-amber num">${f.count} ${tr('lượt', 'hits')}</span>
                      <span class="caption muted num">${dateLabel(f.date)}</span>
                    </div>
                    <p class="small mb8" style="font-weight:600">${esc(tx(f.question))}</p>
                    <button type="button" class="btn ghost sm" data-action="resolve-faq" data-id="${f.id}">${icon('checkCircle','xs')} ${tr('Đánh dấu đã xử lý', 'Mark Resolved')}</button>
                  </div>
                `).join('')}</div>` : mEmptyState({ iconName: 'checkCircle', title: tr('Không còn câu hỏi tồn đọng', 'No open FAQ backlog') })}
              </section>
            </div>
            <section class="panel panel-pad">
              <h3 style="margin:0 0 10px">${icon('book','sm')} ${tr(`Danh mục văn bản (${allDocs.length})`, `Policy Catalog (${allDocs.length})`)}</h3>
              <div class="m-flat-list">
                ${allDocs.map(d => {
                  const isExp = docStatus(d) === 'expired';
                  return mFlatRow({
                    code: d.id,
                    title: tx(d.title),
                    metaLeft: `${tr('Hiệu lực:', 'Valid:')} ${dateLabel(d.effective)} – ${dateLabel(d.expires)}`,
                    metaRight: `${d.clauses?.length || 0} ${tr('điều', 'clauses')}`,
                    badgeHtml: `<span class="badge ${isExp ? 'st-red' : 'st-green'}">${isExp ? tr('Ngưng trích', 'Paused') : tr('Kích hoạt', 'Active')}</span>`,
                    action: 'read-document',
                    id: d.id
                  });
                }).join('')}
              </div>
            </section>
          </div>
        </div>
      `;
    }
    return `
      <div class="subpage-container">
        ${backRow(tr('Quản trị Tri thức & Nạp tài liệu Crema AI', 'Crema AI Knowledge Base & Policy Ingestion'), 'chatbot', btn(tr('Thư viện quy chế', 'Policy Library'), 'open-library', 'book', 'ghost'))}

        <div class="panel panel-pad mb20">
          <div class="between wrap gap12 items-center mb16">
            <div class="row gap8 items-center wrap">
              <span class="badge st-green">${icon('bean','sm')} ${tr('Trạng thái Kho tri thức', 'Knowledge Base Status')}</span>
              <span id="healthStatus" class="small muted num">${esc(statusLine)}</span>
            </div>
            <span class="badge st-slate">${icon('lock','xs')} ${tr(`Role C (Chị C) · Server-to-Server RBAC · k ≥ ${kAnonMin}`, `Role C (Ms. C) · Server-to-Server RBAC · k ≥ ${kAnonMin}`)}</span>
          </div>
          <div class="stats" style="margin-bottom:0">
            <div class="stat"><div class="value num success">${health ? health.total_documents : activeDocs.length}</div><small>${tr('Văn bản đang kích hoạt', 'Active Policies')}</small></div>
            <div class="stat"><div class="value num">${health ? health.total_chunks : totalClauses}</div><small>${health ? tr('Đoạn văn bản (Chunks)', 'Indexed Chunks') : tr('Điều khoản kích hoạt', 'Active Clauses')}</small></div>
            <div class="stat"><div class="value num warning">${unresolvedFaqs.length}</div><small>${tr('Câu hỏi FAQ chờ bổ sung', 'Pending FAQ Items')}</small></div>
            <div class="stat"><div class="value num">${kAnonFaqs.length}</div><small>${tr(`Chủ đề lặp ≥${kAnonMin} lượt (k-anon)`, `Repeated ≥${kAnonMin}x (k-anon)`)}</small></div>
          </div>
        </div>

        <div class="crema-admin-grid mb20">
          <!-- Left: Hot-Ingest Panel (Server-verified Role C Proxy, zero API key in browser) -->
          <section class="panel panel-pad">
            <div class="between wrap gap8 items-center mb12">
              <h3 style="margin:0">${icon('upload','sm')} ${tr('Nạp nóng Tài liệu Chính sách', 'Hot-Ingest Policy Document')}</h3>
              <span class="badge st-blue">${tr('Chỉ Trưởng phòng HR (Chị C)', 'HR Manager Only (Ms. C)')}</span>
            </div>
            <p class="small muted mb16">${tr('Tài liệu tải lên được xác thực quyền Role C trên máy chủ trung gian trước khi lập chỉ mục vào Crema AI.', 'Uploaded documents are authorized via Role C proxy before indexing into Crema AI.')}</p>

            <form id="crema-ingest-form" class="stack gap12" novalidate>
              <div class="field">
                <label for="ingestFile">${tr('Chọn tệp tài liệu (.pdf, .docx, .md, .txt)', 'Choose document file (.pdf, .docx, .md, .txt)')}</label>
                <input id="ingestFile" type="file" accept=".pdf,.docx,.md,.txt">
              </div>
              <div class="form-grid">
                <div class="field">
                  <label for="ingest-doc-code">${tr('Mã văn bản', 'Document Code')} <span style="color:#DC2626">*</span></label>
                  <input id="ingest-doc-code" name="docCode" type="text" placeholder="ATLD-QD-04" value="ATLD-QD-04" required>
                </div>
                <div class="field">
                  <label for="ingest-doc-dept">${tr('Khối ban hành', 'Issuing Department')}</label>
                  <select id="ingest-doc-dept" name="dept">
                    <option value="HSE">${tr('An toàn Lao động (HSE)', 'Occupational Safety (HSE)')}</option>
                    <option value="HR">${tr('Nhân sự (HR)', 'Human Resources (HR)')}</option>
                    <option value="PRODUCTION">${tr('Phân xưởng Sản xuất', 'Production Plant')}</option>
                  </select>
                </div>
              </div>
              <div class="field">
                <label for="ingest-doc-title">${tr('Tiêu đề văn bản quy định', 'Policy Title')} <span style="color:#DC2626">*</span></label>
                <input id="ingest-doc-title" name="docTitle" type="text" placeholder="${esc(tr('Ví dụ: Quy định kiểm soát an toàn kho lạnh -25°C', 'e.g. -25°C Cold Storage Safety Regulation'))}" required>
              </div>
              <div class="form-grid">
                <div class="field">
                  <label for="ingest-effective">${tr('Ngày hiệu lực', 'Effective Date')}</label>
                  <input id="ingest-effective" name="effective" type="date" value="${ENV.businessDate}" required>
                </div>
                <div class="field">
                  <label for="ingest-expires">${tr('Ngày hết hạn', 'Expiration Date')}</label>
                  <input id="ingest-expires" name="expires" type="date" value="2027-12-31" required>
                </div>
              </div>
              <div class="field">
                <label for="ingest-clause-title">${tr('Tiêu đề điều khoản trọng tâm', 'Key Clause Title')}</label>
                <input id="ingest-clause-title" name="clauseTitle" type="text" placeholder="${esc(tr('Ví dụ: Thời gian làm việc tối đa trong kho lạnh', 'e.g. Maximum exposure time in cold storage'))}" value="${esc(tr('Quy định bảo hộ & kiểm soát an toàn', 'PPE & Safety Control Rules'))}">
              </div>
              <div class="field">
                <label for="ingest-clause-text">${tr('Nội dung tóm tắt điều khoản', 'Clause Text')} <span style="color:#DC2626">*</span></label>
                <textarea id="ingest-clause-text" name="clauseText" rows="3" placeholder="${esc(tr('Nhập nội dung cốt lõi để Crema trích dẫn nguyên văn...', 'Enter core policy text for Crema verbatim citation...'))}" required></textarea>
              </div>
              <div class="row gap8 wrap mt4">
                <button type="submit" id="uploadIngestBtn" class="btn primary">${icon('upload','sm')} ${tr('Nạp nóng vào Kho tri thức', 'Ingest into Knowledge Base')}</button>
                <button type="button" id="presetIngestBtn" class="btn ghost" data-action="ingest-preset-doc">${icon('bean','sm')} ${tr('Nạp nhanh Sổ tay Nhà thầu', 'Quick-Load Contractor Handbook')}</button>
              </div>
              <div class="notice mt8" id="ingestMsg" style="display:${state.lastIngestFeedback ? 'block' : 'none'}">${esc(state.lastIngestFeedback || '')}</div>
            </form>
          </section>

          <!-- Right: FAQ Backlog -->
          <section class="panel panel-pad">
            <div class="between wrap gap8 items-center mb12">
              <h3 style="margin:0">${icon('help','sm')} ${tr('FAQ Backlog (Chưa có quy định)', 'FAQ Backlog (Uncovered Topics)')}</h3>
              <button type="button" id="loadBacklogBtn" class="btn ghost sm" data-action="refresh-faq-backlog">${icon('refresh','xs')} ${tr('Tải Backlog', 'Refresh Backlog')}</button>
            </div>
            <p id="backlogMsg" class="small muted mb12">${esc(state.cremaBacklogError || tr('Các câu hỏi ngoài phạm vi/chưa đủ điều khoản được tự động xóa SĐT, email, mã nhân viên và chỉ hiển thị khi lặp ≥ 3 lượt.', 'Out-of-scope queries automatically strip phone, email, and employee IDs and appear once repeated ≥ 3 times.'))}</p>

            <div class="mode-segmented mb16" role="tablist" aria-label="${esc(tr('Lọc FAQ Backlog', 'Filter FAQ Backlog'))}">
              <button type="button" class="mode-tab ${faqFilter==='pending'?'active':''}" data-action="set-faq-filter" data-filter="pending">${tr('Chờ bổ sung', 'Pending')} (${unresolvedFaqs.length})</button>
              <button type="button" class="mode-tab ${faqFilter==='kanon'?'active':''}" data-action="set-faq-filter" data-filter="kanon">${tr(`Lặp ≥ ${kAnonMin} lượt`, `Repeated ≥ ${kAnonMin}x`)} (${kAnonFaqs.length})</button>
              <button type="button" class="mode-tab ${faqFilter==='all'?'active':''}" data-action="set-faq-filter" data-filter="all">${S.common.all} (${allFaqs.length})</button>
            </div>

            <div id="backlogBody" class="faq-backlog-list stack gap10">
              ${shownFaqs.length ? shownFaqs.map(f => `
                <div class="faq-backlog-item">
                  <div class="faq-backlog-q">
                    <strong>${esc(tx(f.question))}</strong>
                  </div>
                  <div class="between wrap gap8 items-center mt8">
                    <div class="row gap8 items-center wrap">
                      <span class="caption muted num">${shortDate(f.date)}</span>
                      <span class="badge ${f.count >= 3 ? 'st-red' : 'st-amber'} num">${f.count} ${tr('lượt hỏi', 'queries')}</span>
                      ${f.resolved ? `<span class="badge st-green">${tr('Đã bổ sung', 'Resolved')} (${dateLabel(f.resolvedOn || f.date)})</span>` : `<span class="badge neutral">${tr('Chờ bổ sung', 'Pending')}</span>`}
                    </div>
                    ${f.fromServer ? `<span class="small muted">k-anon SQLite</span>` : (f.resolved
                      ? `<span class="small muted">${tr('Hoàn tất', 'Done')}</span>`
                      : `<button type="button" class="btn ghost sm" data-action="resolve-faq" data-id="${f.id}">${icon('check','xs')} ${tr('Đã xử lý', 'Mark Resolved')}</button>`)}
                  </div>
                </div>
              `).join('') : `<div class="p-4 text-center muted small" style="border:1px dashed var(--line);border-radius:8px">${tr(`Chưa có chủ đề nào đạt ngưỡng k-anonymity (≥ ${kAnonMin} lượt hỏi) hoặc mục lọc trống.`, `No topics meet the k-anonymity threshold (≥ ${kAnonMin} queries) in this view.`)}</div>`}
            </div>
          </section>
        </div>

        <!-- Bottom: Indexed Documents Catalog -->
        <section class="panel panel-pad">
          <div class="between wrap gap12 items-center mb16">
            <h3 style="margin:0">${icon('file','sm')} ${tr('Danh mục Văn bản Nguồn của Crema AI', 'Crema AI Indexed Policy Documents')} (${health ? health.documents.length : allDocs.length})</h3>
            <span class="caption muted">${tr('Văn bản hết hạn được giữ để tra cứu lịch sử nhưng tự động khóa trích dẫn trên AI.', 'Expired documents remain archived for reference and are excluded from AI citations.')}</span>
          </div>
          ${health && Array.isArray(health.documents) ? `
            <div class="row gap8 wrap mb16">
              ${health.documents.map(docId => `<span class="badge st-green">${icon('checkCircle','xs')} ${esc(docId)}</span>`).join('')}
            </div>
          ` : ''}
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>${tr('Mã VB', 'Code')}</th><th>${tr('Tên văn bản quy chế', 'Policy Document Title')}</th><th>${tr('Hiệu lực', 'Validity')}</th><th>${tr('Điều khoản', 'Clauses')}</th><th>${tr('Trạng thái AI', 'AI Status')}</th><th>${tr('Thao tác', 'Actions')}</th></tr></thead>
              <tbody>
                ${allDocs.map(d => {
                  const st = docStatus(d);
                  const isExp = st === 'expired';
                  return `
                    <tr>
                      <td data-label="${tr('Mã VB', 'Code')}" class="num"><strong>${esc(d.id)}</strong></td>
                      <td data-label="${tr('Tên văn bản', 'Title')}">${esc(tx(d.title))}${d.simulatedUpload ? ` <span class="badge st-blue">${tr('Vừa nạp', 'New')}</span>` : ''}</td>
                      <td data-label="${tr('Hiệu lực', 'Validity')}" class="num">${dateLabel(d.effective)} – ${dateLabel(d.expires)}</td>
                      <td data-label="${tr('Điều khoản', 'Clauses')}" class="num">${d.clauses?.length || 0}</td>
                      <td data-label="${tr('Trạng thái AI', 'AI Status')}"><span class="badge ${isExp ? 'st-red' : 'st-green'}">${isExp ? tr('Ngưng trích dẫn', 'Excluded') : tr('Đang kích hoạt', 'Active')}</span></td>
                      <td data-label="${tr('Thao tác', 'Actions')}">
                        <div class="row gap8">
                          <button type="button" class="btn ghost sm" data-action="read-document" data-id="${d.id}">${tr('Xem', 'View')}</button>
                          <button type="button" class="btn ghost sm" data-action="download-document" data-id="${d.id}" aria-label="${esc(tr(`Tải ${d.id}`, `Download ${d.id}`))}">${icon('download','xs')}</button>
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    `;
  }
  function openDocument(id,clause=null) { go("doc", id); return; if(!currentUser())return;const d=db.documents.find(d=>d.id===id);if(!d)return toast(S.common.notFound,true);setModal(d.title,`<p class="small muted" style="overflow-wrap:anywhere">${esc(d.name)}</p><p class="caption muted mt8">${fmt(S.crema.effectiveDates,{from:dateLabel(d.effective),to:dateLabel(d.expires)})}</p>${d.expires<ENV.businessDate?`<div class="notice warning mt16">${S.common.expired}${S.common.dot}${S.crema.archive}</div>`:''}<div class="article-content">${d.clauses.map(c=>`<section class="section mt24" id="clause-${c.id.replace('.','-')}"><div class="between"><h3>${esc(c.code+S.common.dot+c.title)}</h3><span class="badge neutral">${fmt(S.common.page,{n:c.page})}</span></div><p>${esc(c.text)}</p></section>`).join('')}</div><div class="notice">${S.crema.mockPdf}</div><div class="modal-actions">${btn(S.common.download,'download-document','download','primary',`data-id="${d.id}"`)}</div>`,{wide:true,type:'document',id:d.id});if(clause)later(()=>$('#clause-'+clause.replace('.','-'))?.scrollIntoView({block:'start'}),80);}
  function openDocumentArchive() {if(!currentUser())return;const docs=db.documents.filter(d=>d.expires<ENV.businessDate);setModal(S.news.archive,`<p class="modal-description">${S.crema.archive}</p>${docs.length?docs.map(d=>`<button class="source" data-action="read-document" data-id="${d.id}">${icon('file')}<span><strong>${esc(d.title)}</strong><small class="muted">${esc(d.name)}</small><small class="muted" style="display:block">${S.common.expired}${S.common.dot}${dateLabel(d.expires)}</small></span></button>`).join(''):empty()}`,{type:'document-archive'});}
  function pdfAscii(value) {return String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').replace(/[^\x20-\x7E]/g,' ').replace(/\\/g,'\\\\').replace(/\(/g,'\\(').replace(/\)/g,'\\)');}
  function wrapPdf(value,width=82) {const words=String(value).split(/\s+/),lines=[];let line='';words.forEach(w=>{if((line+' '+w).length>width&&line){lines.push(line);line=w;}else line+=(line?' ':'')+w;});if(line)lines.push(line);return lines;}
  function makeTextPdf(pages) {
    const objects=['<< /Type /Catalog /Pages 2 0 R >>',`<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_,i)=>(4+i*2)+' 0 R').join(' ')}] >>`,'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'];
    pages.forEach((page,i)=>{const lines=page.lines.flatMap(line=>wrapPdf(line));const stream=`BT\n/F1 16 Tf\n50 790 Td\n(${pdfAscii(page.title)}) Tj\n/F1 11 Tf\n0 -24 Td\n${lines.map(line=>`0 -18 Td\n(${pdfAscii(line)}) Tj`).join('\n')}\nET\nBT\n/F1 10 Tf\n50 35 Td\n(${pdfAscii(fmt(S.common.page,{n:i+1}))}) Tj\nET\nBT\n/F1 9 Tf\n280 35 Td\n(${pdfAscii('iLD Coffee Vietnam - Luu hanh noi bo')}) Tj\nET`;objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5+i*2} 0 R >>`,`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);});
    let pdf='%PDF-1.4\n',offsets=[0];objects.forEach((o,i)=>{offsets.push(pdf.length);pdf+=`${i+1} 0 obj\n${o}\nendobj\n`;});const xref=pdf.length;pdf+=`xref\n0 ${objects.length+1}\n0000000000 65535 f \n${offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n ').join('\n')}\ntrailer\n<< /Size ${objects.length+1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;return new Blob([pdf],{type:'application/pdf'});
  }
  function downloadDocument(id) {if(!currentUser())return;const d=db.documents.find(d=>d.id===id);if(!d)return toast(S.common.notFound,true);const pages=Array.from({length:d.pages},(_,i)=>({title:d.title,lines:[d.name,S.crema.mockPdf,'',...d.clauses.filter(c=>c.page===i+1).flatMap(c=>[c.code+S.common.dot+c.title,'',c.text])]}));downloadBlob(makeTextPdf(pages),d.name);}

function renderLibraryPage() {
    const activeTab = state.libraryTab || 'valid';
    const q = (state.librarySearch || '').toLowerCase().trim();

    const allDocs = db.documents || [];
    const validDocs = allDocs.filter(d => docStatus(d) === 'valid');
    const expiredDocs = allDocs.filter(d => docStatus(d) === 'expired');

    let displayed = allDocs;
    if (activeTab === 'valid') displayed = validDocs;
    else if (activeTab === 'expired') displayed = expiredDocs;

    if (q) {
      displayed = displayed.filter(d => d.title.toLowerCase().includes(q) || tx(d.title).toLowerCase().includes(q) || d.id.toLowerCase().includes(q));
    }

    if (isMobileShell()) {
      const chipItems = [
        { key: 'all', label: S.common.all, count: allDocs.length },
        { key: 'valid', label: tr('Còn hiệu lực', 'Active'), count: validDocs.length },
        { key: 'expired', label: tr('Hết hiệu lực', 'Expired'), count: expiredDocs.length }
      ];
      return `
        <div class="m-page">
          ${mSubpageHeader({
            title: tr('Thư viện quy chế', 'Policy Library'),
            fallback: 'chatbot',
            rightHtml: isCremaAdmin(currentUser()) ? `<button type="button" class="m-icon-btn" data-action="open-crema-admin" aria-label="${esc(tr('Quản trị tri thức', 'Knowledge Admin'))}">${icon('upload', 'sm')}</button>` : ''
          })}
          <div class="m-pad" style="background:var(--surface);border-bottom:1px solid var(--line)">
            <div class="m-search-box" style="margin-bottom:0">
              <span class="m-search-ico">${icon('search', 'sm')}</span>
              <input type="search" inputmode="search" placeholder="${esc(tr('Tìm theo tên hoặc mã tệp...', 'Search by title or code...'))}" aria-label="${esc(tr('Tìm quy chế', 'Search policies'))}" value="${esc(state.librarySearch||'')}" data-action="search-library">
            </div>
          </div>
          ${mChipStrip(chipItems, activeTab, 'set-library-tab', 'data-tab')}
          <div class="m-flat-list">
            ${displayed.length ? displayed.map(d => {
              const isExp = docStatus(d) === 'expired';
              return mFlatRow({
                code: d.id,
                title: tx(d.title),
                metaLeft: `${tr('Hiệu lực:', 'Effective:')} ${dateLabel(d.effective)}`,
                metaRight: `${tr('Hết hạn:', 'Expires:')} ${dateLabel(d.expires)}`,
                badgeHtml: `<span class="badge ${isExp ? 'st-red' : 'st-green'}">${isExp ? tr('Hết hiệu lực', 'Expired') : tr('Còn hiệu lực', 'Active')}</span>`,
                action: 'read-document',
                id: d.id
              });
            }).join('') : mEmptyState({ iconName: 'book', title: tr('Không tìm thấy văn bản phù hợp', 'No matching policy found') })}
          </div>
        </div>
      `;
    }
    return `
      <div class="subpage-container">
        ${backRow(tr('Thư viện quy chế & chính sách iLD', 'iLD Policy & Regulation Library'), 'chatbot', isCremaAdmin(currentUser()) ? btn(tr('Nạp tài liệu & FAQ Backlog', 'Ingest & FAQ Backlog'), 'open-crema-admin', 'upload', 'primary') : '')}
        <div class="panel panel-pad mb20">
          <div class="between wrap gap16 mb20">
            <div class="mode-segmented">
              <button type="button" class="mode-tab ${activeTab==='all'?'active':''}" data-action="set-library-tab" data-tab="all">${S.common.all} (${allDocs.length})</button>
              <button type="button" class="mode-tab ${activeTab==='valid'?'active':''}" data-action="set-library-tab" data-tab="valid">${tr('Còn hiệu lực', 'Active')} (${validDocs.length})</button>
              <button type="button" class="mode-tab ${activeTab==='expired'?'active':''}" data-action="set-library-tab" data-tab="expired">${tr('Hết hiệu lực', 'Expired')} (${expiredDocs.length})</button>
            </div>
            <div class="search-input-box library-search-box">
              ${icon('search','sm')}
              <input type="search" placeholder="${esc(tr('Tìm theo tên hoặc mã tệp...', 'Search by title or code...'))}" value="${esc(state.librarySearch||'')}" data-action="search-library">
            </div>
          </div>

          <div class="doc-library-grid">
            ${displayed.map(d => {
              const st = docStatus(d);
              const isExp = st === 'expired';
              return `
                <div class="doc-card ${isExp?'expired':''}" data-action="read-document" data-id="${d.id}">
                  <div class="row between items-center">
                    <span class="badge ${isExp?'st-red':'st-green'}">
                      ${icon(isExp?'lock':'checkCircle','sm')} ${isExp?tr('Hết hiệu lực', 'Expired'):tr('Còn hiệu lực', 'Active')}
                    </span>
                    <span class="doc-card-code num">${d.id}</span>
                  </div>
                  <h4 class="doc-card-title">${esc(tx(d.title))}</h4>
                  <div class="doc-card-dates">
                    <span>${tr('Hiệu lực:', 'Effective:')} <strong class="num">${dateLabel(d.effective)}</strong></span>
                    <span class="crumb-separator">·</span>
                    <span>${tr('Hết hạn:', 'Expires:')} <strong class="num">${dateLabel(d.expires)}</strong></span>
                  </div>
                  ${isExp ? `
                    <div class="caption muted" style="color:var(--danger)">
                      ${tr('Chỉ lưu trữ để đối chiếu, không dùng làm hướng dẫn hiện hành.', 'Archived for reference only; not for active operational use.')}
                    </div>
                  ` : ''}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }

  /* === DOCUMENT DETAIL PAGE === */
  function renderDocDetailPage(id) {
    const d = db.documents.find(doc => doc.id === id);
    if (!d) {
      toast(S.common.notFound, true);
      go('library');
      return '';
    }
    const st = docStatus(d);
    const isExp = st === 'expired';
    const isUpcoming = st === 'upcoming';
    const daysLeft = (!isExp && d.expires) ? calendarDays(ENV.businessDate, d.expires) : null;
    const isSoonExp = daysLeft !== null && daysLeft >= 0 && daysLeft <= 30;
    const dispDocTitle = tx(d.title);

    if (isMobileShell()) {
      return `
        <div class="m-page m-has-sticky-footer">
          ${mSubpageHeader({ title: dispDocTitle, fallback: 'library' })}
          <div class="m-sub-body">
            ${isExp ? `
              <div class="notice warning mb12">
                ${tr('<strong>Đã hết hiệu lực:</strong> Văn bản chỉ dùng đối chiếu lịch sử, Crema không trích dẫn hướng dẫn hiện hành.', '<strong>Expired:</strong> Archived for historical reference only; Crema excludes this from active guidance.')}
              </div>
            ` : ''}
            ${isSoonExp ? `
              <div class="notice warning mb12">
                ${tr(`<strong>Sắp hết hiệu lực:</strong> Còn ${daysLeft} ngày (${dateLabel(d.expires)}).`, `<strong>Expiring soon:</strong> ${daysLeft} days left (${dateLabel(d.expires)}).`)}
              </div>
            ` : ''}
            <div class="m-detail-meta">
              <div class="between wrap gap8 mb8">
                <span class="badge ${isExp?'st-red':(isUpcoming?'st-slate':'st-green')}">
                  ${icon(isExp?'lock':'checkCircle','sm')} ${isExp?tr('Hết hiệu lực','Expired'):(isUpcoming?tr('Sắp có hiệu lực','Upcoming'):tr('Còn hiệu lực','Active'))}
                </span>
                <span class="caption muted num">${tr('Mã:', 'Code:')} <strong>${esc(d.id)}</strong></span>
              </div>
              <h2 style="font-size:18px;line-height:1.35;margin:0 0 6px">${esc(dispDocTitle)}</h2>
              <p class="small muted m0">${esc(d.name)} · ${tr('Hiệu lực', 'Effective')} ${dateLabel(d.effective)} – ${dateLabel(d.expires)}</p>
            </div>
            ${isEn() ? `<div class="notice mb12">${tr('', 'Official Vietnamese regulation clauses shown verbatim below.')}</div>` : ''}
            <div class="stack gap12">
              ${(d.clauses||[]).map(c => `
                <article class="panel panel-pad">
                  <div class="between items-center gap8 mb8">
                    <h3 style="font-size:15px;margin:0">${esc(c.code ? tx(c.code) + S.common.dot + tx(c.title) : tx(c.title))}</h3>
                    <span class="badge neutral nowrap">${fmt(S.common.page,{n:c.page})}</span>
                  </div>
                  <p class="verbatim-vi" style="font-size:15px;line-height:1.6;margin:0">${esc(c.text || c.body || '')}</p>
                </article>
              `).join('')}
            </div>
            <div class="notice mt16">${S.crema.mockPdf}</div>
          </div>
          ${mStickyFooter(`<button type="button" class="btn primary grow" data-action="download-document" data-id="${esc(d.id)}">${icon('download', 'sm')} ${S.common.download}</button>`)}
        </div>
      `;
    }
    return `
      <div class="subpage-container">
        ${backRow(dispDocTitle, 'library')}
        <div class="panel panel-pad">
          ${isExp ? `
            <div class="notice warning mb20">
              ${tr('<strong>VĂN BẢN ĐÃ HẾT HIỆU LỰC:</strong> Văn bản này chỉ dùng cho mục đích lưu trữ và đối chiếu lịch sử. Hệ thống Crema không sử dụng nội dung này để hướng dẫn nhân sự.', '<strong>EXPIRED POLICY:</strong> Archived for historical reference only. Crema does not cite expired rules for active operations.')}
            </div>
          ` : ''}
          ${isSoonExp ? `
            <div class="notice warning mb20">
              ${tr(`<strong>VĂN BẢN SẮP HẾT HIỆU LỰC:</strong> Còn ${daysLeft} ngày nữa văn bản này sẽ hết hiệu lực (${dateLabel(d.expires)}). Vui lòng chuẩn bị rà soát ban hành văn bản thay thế.`, `<strong>EXPIRING SOON:</strong> ${daysLeft} days until expiration (${dateLabel(d.expires)}). Please prepare a policy review/renewal.`)}
            </div>
          ` : ''}
          <div class="between wrap mb20">
            <span class="badge ${isExp?'st-red':(isUpcoming?'st-slate':'st-green')}">
              ${icon(isExp?'lock':'checkCircle','sm')} ${isExp?tr('Hết hiệu lực','Expired'):(isUpcoming?tr('Sắp có hiệu lực','Upcoming'):tr('Còn hiệu lực','Active'))}
            </span>
            <span class="num text-muted">${tr('Mã lưu trữ:', 'Archive Code:')} <strong>${d.id}</strong></span>
          </div>

          <h1 style="font-size:24px;margin-bottom:12px">${esc(dispDocTitle)}</h1>
          <p class="small muted mb24">${tr('Tệp ban hành:', 'Issued file:')} <strong>${esc(d.name)}</strong> · ${tr('Hiệu lực:', 'Effective:')} ${dateLabel(d.effective)} – ${dateLabel(d.expires)}</p>
          ${isEn() ? `<div class="notice mb16">${tr('', 'Official Vietnamese regulation text is displayed verbatim for compliance accuracy.')}</div>` : ''}

          <div class="article-content stack gap16">
            ${(d.clauses||[]).map(c => `
              <div class="clause-box" style="border-left:3px solid var(--primary);padding-left:14px;margin-bottom:16px">
                <div class="between items-center mb4">
                  <h4>${esc(c.code ? tx(c.code) + S.common.dot + tx(c.title) : tx(c.title))}</h4>
                  <span class="badge neutral">${fmt(S.common.page,{n:c.page})}</span>
                </div>
                <p class="mt4 verbatim-vi" style="line-height:1.6">${esc(c.text || c.body || '')}</p>
              </div>
            `).join('')}
          </div>
          <div class="notice mt24">${S.crema.mockPdf}</div>
          <div class="modal-actions mt24">
            ${btn(S.common.download,'download-document','download','primary',`data-id="${d.id}"`)}
          </div>
        </div>
      </div>
    `;
  }

    /* === APPLICATION DETAIL PAGE WITH INLINE EXPANDABLE PANELS === */
