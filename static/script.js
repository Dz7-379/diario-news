// Variáveis globais
let currentLeague = 'champions_league';
let matchesData = {};

// Elementos DOM
const leagueTabs = document.querySelectorAll('.league-tab');
const matchesContainer = document.getElementById('matches-container');
const matchModal = document.getElementById('match-modal');
const modalContent = document.getElementById('match-detail-content');
const modalClose = document.querySelector('.modal-close');

// Event Listeners
leagueTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const league = tab.getAttribute('data-league');
        loadLeague(league);
        updateActiveTab(tab);
    });
});

if (modalClose) {
    modalClose.addEventListener('click', closeModal);
}

matchModal?.addEventListener('click', (e) => {
    if (e.target === matchModal) {
        closeModal();
    }
});

// Carregar liga
async function loadLeague(league) {
    currentLeague = league;
    matchesContainer.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
    
    try {
        const response = await fetch(`/api/matches/${league}`);
        const data = await response.json();
        matchesData = data.matches || [];
        renderMatches();
    } catch (error) {
        console.error('Erro ao carregar liga:', error);
        matchesContainer.innerHTML = '<p style="padding: 40px; text-align: center; color: var(--ink-hint);">Erro ao carregar dados</p>';
    }
}

// Atualizar aba ativa
function updateActiveTab(activeTab) {
    leagueTabs.forEach(tab => tab.classList.remove('active'));
    activeTab.classList.add('active');
}

// Renderizar matches
function renderMatches() {
    if (matchesData.length === 0) {
        matchesContainer.innerHTML = '<p style="padding: 40px; text-align: center; color: var(--ink-hint); grid-column: 1 / -1;">Sem jogos agendados para esta liga</p>';
        return;
    }

    matchesContainer.innerHTML = matchesData.map(match => `
        <div class="match-card" onclick="openMatchDetail('${match.id}')">
            <div class="match-header">
                <span class="league-info">${match.league}</span>
                <span class="match-status status-${match.status}">${formatStatus(match.status)}</span>
            </div>
            <div class="match-body">
                <div class="match-teams">
                    <div class="team">
                        <span class="team-flag">${match.home.flag}</span>
                        <span>${match.home.abbr}</span>
                    </div>
                    <div class="score">
                        <div class="score-number">${match.score.home} – ${match.score.away}</div>
                        <div class="score-time">${formatDate(match.date)}</div>
                    </div>
                    <div class="team away">
                        <span>${match.away.abbr}</span>
                        <span class="team-flag">${match.away.flag}</span>
                    </div>
                </div>
                <div class="odds-bar">
                    <div class="odd-item">
                        <div class="odd-label">${match.home.abbr}</div>
                        <div class="odd-value">${match.odds.home.toFixed(1)}%</div>
                    </div>
                    <div class="odd-item">
                        <div class="odd-label">Empate</div>
                        <div class="odd-value">${match.odds.draw.toFixed(1)}%</div>
                    </div>
                    <div class="odd-item">
                        <div class="odd-label">${match.away.abbr}</div>
                        <div class="odd-value">${match.odds.away.toFixed(1)}%</div>
                    </div>
                </div>
                <div class="match-meta">
                    <div class="meta-item">
                        <div class="meta-label">Estádio</div>
                        <div class="meta-value">${match.stadium.substring(0, 15)}...</div>
                    </div>
                    <div class="meta-item">
                        <div class="meta-label">Árbitro</div>
                        <div class="meta-value">${match.referee.split(' ')[0]}</div>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

// Abrir detalhe do jogo
async function openMatchDetail(matchId) {
    try {
        const response = await fetch(`/api/match/${matchId}`);
        const match = await response.json();
        renderMatchDetail(match);
        matchModal.style.display = 'flex';
    } catch (error) {
        console.error('Erro ao carregar detalhe:', error);
    }
}

// Fechar modal
function closeModal() {
    matchModal.style.display = 'none';
}

// Renderizar detalhe do jogo
function renderMatchDetail(match) {
    const statsHtml = renderStats(match.stats);
    const eventsHtml = renderEvents(match.events);

    modalContent.innerHTML = `
        <div class="match-detail">
            <div class="detail-header">
                <h2>${match.league}</h2>
                <p style="font-size: 12px; color: var(--ink-hint); margin-top: 4px;">${formatFullDate(match.date)}</p>
            </div>

            <div class="detail-teams">
                <div class="detail-team">
                    <span style="font-size: 20px;">${match.home.flag}</span>
                    <span class="detail-team-name">${match.home.name}</span>
                </div>
                <div class="score">
                    <div class="detail-score">${match.score.home}</div>
                </div>
                <div class="detail-team away">
                    <span style="font-size: 20px;">${match.away.flag}</span>
                    <span class="detail-team-name">${match.away.name}</span>
                </div>
            </div>

            <div style="text-align: center; margin-bottom: 16px; padding-bottom: 16px; border-bottom: 0.5px solid var(--rule);">
                <span class="match-status status-${match.status}" style="font-size: 11px; padding: 6px 12px;">${formatStatus(match.status)}</span>
            </div>

            <div style="margin-bottom: 16px; display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px;">
                <div style="text-align: center; padding: 12px; background: var(--gold-subtle); border-radius: 6px;">
                    <div style="font-size: 11px; color: var(--ink-hint); margin-bottom: 4px;">Vitória ${match.home.abbr}</div>
                    <div style="font-size: 16px; font-weight: 600; color: var(--gold);">${match.odds.home.toFixed(1)}%</div>
                </div>
                <div style="text-align: center; padding: 12px; background: var(--gold-subtle); border-radius: 6px;">
                    <div style="font-size: 11px; color: var(--ink-hint); margin-bottom: 4px;">Empate</div>
                    <div style="font-size: 16px; font-weight: 600; color: var(--gold);">${match.odds.draw.toFixed(1)}%</div>
                </div>
                <div style="text-align: center; padding: 12px; background: var(--gold-subtle); border-radius: 6px;">
                    <div style="font-size: 11px; color: var(--ink-hint); margin-bottom: 4px;">Vitória ${match.away.abbr}</div>
                    <div style="font-size: 16px; font-weight: 600; color: var(--gold);">${match.odds.away.toFixed(1)}%</div>
                </div>
            </div>

            <div class="detail-tabs">
                <button class="detail-tab active" onclick="switchDetailTab(this, 'stats')">ESTATÍSTICAS</button>
                <button class="detail-tab" onclick="switchDetailTab(this, 'events')">EVENTOS</button>
                <button class="detail-tab" onclick="switchDetailTab(this, 'info')">INFORMAÇÕES</button>
            </div>

            <div id="stats-tab" class="detail-tab-content">
                ${statsHtml}
            </div>

            <div id="events-tab" class="detail-tab-content" style="display: none;">
                ${eventsHtml}
            </div>

            <div id="info-tab" class="detail-tab-content" style="display: none;">
                <div style="display: grid; gap: 12px;">
                    <div style="padding: 10px; background: var(--gold-subtle); border-radius: 6px;">
                        <div style="font-size: 11px; color: var(--ink-hint); margin-bottom: 4px;">ESTÁDIO</div>
                        <div style="font-weight: 500; color: var(--ink);">${match.stadium}</div>
                    </div>
                    <div style="padding: 10px; background: var(--gold-subtle); border-radius: 6px;">
                        <div style="font-size: 11px; color: var(--ink-hint); margin-bottom: 4px;">ÁRBITRO</div>
                        <div style="font-weight: 500; color: var(--ink);">${match.referee}</div>
                    </div>
                    <div style="padding: 10px; background: var(--gold-subtle); border-radius: 6px;">
                        <div style="font-size: 11px; color: var(--ink-hint); margin-bottom: 4px;">PÚBLICO</div>
                        <div style="font-weight: 500; color: var(--ink);">${match.attendance ? match.attendance.toLocaleString() : 'Não disponível'}</div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Renderizar estatísticas
function renderStats(stats) {
    const statLabels = [
        { key: 'possession', label: 'Posse' },
        { key: 'shots', label: 'Chutes' },
        { key: 'shots_on_target', label: 'Chutes ao gol' },
        { key: 'passes', label: 'Passes' },
        { key: 'pass_accuracy', label: 'Precisão %' },
        { key: 'corners', label: 'Escanteios' },
        { key: 'fouls', label: 'Faltas' },
        { key: 'yellow_cards', label: 'Amarelos' },
    ];

    return `
        <div class="stats-grid">
            ${statLabels.map(stat => {
                const homeVal = stats.home[stat.key] || 0;
                const awayVal = stats.away[stat.key] || 0;
                const homePercent = homeVal + awayVal > 0 ? (homeVal / (homeVal + awayVal)) * 100 : 50;
                
                return `
                    <div class="stat-row">
                        <div style="text-align: right;">
                            <div class="stat-value">${homeVal}</div>
                        </div>
                        <div class="stat-bars">
                            <div class="stat-bar-home" style="width: ${homePercent}%"></div>
                            <div class="stat-bar-away" style="width: ${100 - homePercent}%"></div>
                        </div>
                        <div style="text-align: left;">
                            <div class="stat-value">${awayVal}</div>
                        </div>
                    </div>
                    <div class="stat-label" style="grid-column: 1 / -1; margin-bottom: 6px;">${stat.label}</div>
                `;
            }).join('')}
        </div>
    `;
}

// Renderizar eventos
function renderEvents(events) {
    if (events.length === 0) {
        return '<p style="text-align: center; color: var(--ink-hint); padding: 20px;">Nenhum evento registrado</p>';
    }

    return `
        <div class="events-list">
            ${events.map(event => `
                <div class="event-item">
                    <div class="event-time">${event.minute}'</div>
                    <div class="event-description">
                        <span class="event-player">${event.player}</span>
                        <span>${event.type === 'goal' ? '⚽ Gol' : event.type === 'yellow' ? '🟨 Amarelo' : '🔴 Vermelho'}</span>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

// Trocar aba de detalhe
function switchDetailTab(tabButton, tabName) {
    document.querySelectorAll('.detail-tab').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.detail-tab-content').forEach(content => content.style.display = 'none');
    
    tabButton.classList.add('active');
    document.getElementById(`${tabName}-tab`).style.display = 'block';
}

// Utilidades de formatação
function formatStatus(status) {
    const statusMap = {
        'scheduled': 'AGENDADO',
        'live': 'AO VIVO',
        'finished': 'ENCERRADO'
    };
    return statusMap[status] || status;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const days = Math.floor((date - new Date()) / (1000 * 60 * 60 * 24));
    
    if (days === 0) return 'Hoje';
    if (days === 1) return 'Amanhã';
    if (days < 0) return 'Encerrado';
    
    return date.toLocaleDateString('pt-BR', { month: 'short', day: 'numeric' });
}

function formatFullDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Carregar primeira liga
loadLeague('champions_league');
