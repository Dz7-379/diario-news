// Estado da aplicação
let currentLeague = 'champions_league';
let allGames = [];
let selectedGame = null;

const API_BASE = 'http://localhost:5000/api';

// Inicializar aplicação
document.addEventListener('DOMContentLoaded', () => {
    loadGames(currentLeague);
    loadAllGamesForStats();
});

// ===== NAVEGAÇÃO ABAS =====
function switchTab(tabName) {
    // Esconder todas as abas
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    // Mostrar aba selecionada
    const tabId = tabName + '-tab';
    if (document.getElementById(tabId)) {
        document.getElementById(tabId).classList.add('active');
    }

    // Marcar botão como ativo
    event.target.classList.add('active');

    // Se mudar para stats, garantir que estadísticas sejam carregadas
    if (tabName === 'stats') {
        displayStatsSelector();
    }
}

// ===== FUTEBOL - CARREGAMENTO DE JOGOS =====
function filterLeague(league) {
    currentLeague = league;
    
    // Atualizar botões ativos
    document.querySelectorAll('.league-tab').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    loadGames(league);
}

async function loadGames(league) {
    try {
        const response = await fetch(`${API_BASE}/games/${league}`);
        const games = await response.json();
        displayGames(games);
    } catch (error) {
        console.error('Erro ao carregar jogos:', error);
        document.getElementById('games-container').innerHTML = '<p>Erro ao carregar jogos</p>';
    }
}

async function loadAllGamesForStats() {
    try {
        const response = await fetch(`${API_BASE}/games`);
        allGames = await response.json();
    } catch (error) {
        console.error('Erro ao carregar todos os jogos:', error);
    }
}

function displayGames(games) {
    const container = document.getElementById('games-container');
    
    if (games.length === 0) {
        container.innerHTML = '<p style="padding: 20px; text-align: center; color: #7a7268;">Sem jogos agendados</p>';
        return;
    }

    let html = '';

    // Agrupar por data
    const gamesByDate = {};
    games.forEach(game => {
        const date = game.date;
        if (!gamesByDate[date]) {
            gamesByDate[date] = [];
        }
        gamesByDate[date].push(game);
    });

    // Renderizar por data
    Object.keys(gamesByDate).sort().forEach(date => {
        const dateObj = new Date(date);
        const formattedDate = dateObj.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' });
        
        html += `<div style="padding: 12px 20px; background: #ede9e2; font-size: 11px; font-weight: 500; letter-spacing: 1px; color: #7a7268; text-transform: uppercase; border-top: 0.5px solid rgba(26,24,20,0.12);">${formattedDate}</div>`;

        gamesByDate[date].forEach(game => {
            const statusClass = game.status === 'scheduled' ? 'status-scheduled' : 'status-live';
            const statusText = game.status === 'scheduled' ? 'AGENDADO' : 'AO VIVO';
            
            let scoreHTML = '';
            if (game.status === 'scheduled') {
                scoreHTML = `
                    <div class="game-score-box">
                        <div class="game-score" style="font-size: 14px; letter-spacing: 0; color: #7a7268;">às ${game.time}</div>
                        <div class="game-status ${statusClass}">${statusText}</div>
                        ${game.probabilities ? `
                            <div class="prob-bar">
                                <div class="prob-home" style="width: ${game.probabilities.home}%"></div>
                                <div class="prob-draw" style="width: ${game.probabilities.draw}%"></div>
                                <div class="prob-away" style="width: ${game.probabilities.away}%"></div>
                            </div>
                            <div class="prob-text">${game.probabilities.home.toFixed(0)}% · ${game.probabilities.away.toFixed(0)}%</div>
                        ` : ''}
                    </div>
                `;
            } else {
                scoreHTML = `
                    <div class="game-score-box">
                        <div class="game-score">${game.home_score} – ${game.away_score}</div>
                        <div class="game-status ${statusClass}">${statusText}</div>
                        <div class="game-time">${game.time}</div>
                    </div>
                `;
            }

            html += `
                <div class="game-item" onclick="showGameModal('${game.id}')">
                    <div class="game-team">${game.home_team}</div>
                    ${scoreHTML}
                    <div class="game-team away">${game.away_team}</div>
                </div>
            `;
        });
    });

    container.innerHTML = html;
}

// ===== MODAL DE DETALHES DO JOGO =====
async function showGameModal(gameId) {
    try {
        const response = await fetch(`${API_BASE}/game/${gameId}`);
        const game = await response.json();
        selectedGame = game;

        const modal = document.getElementById('game-modal');
        const modalBody = document.getElementById('modal-body');

        let statsHTML = '';
        if (game.stats && game.stats.home && game.stats.away) {
            statsHTML = `
                <div class="stat-display" style="margin-top: 16px;">
                    <h4 style="text-align: center; font-size: 12px; color: #7a7268; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 12px;">Estatísticas do Jogo</h4>
                    <div class="stat-teams">
                        <div class="team-stats">
                            <h3>${game.home_team}</h3>
                            <div class="stat-row">
                                <span class="stat-label">Posse</span>
                                <div class="stat-bar-container" style="width: 60%;">
                                    <div class="stat-bar"><div class="stat-bar-fill" style="width: ${game.stats.home.possession}%"></div></div>
                                    <span class="stat-value">${game.stats.home.possession}%</span>
                                </div>
                            </div>
                            <div class="stat-row">
                                <span class="stat-label">Chutes</span>
                                <span class="stat-value">${game.stats.home.shots}</span>
                            </div>
                            <div class="stat-row">
                                <span class="stat-label">Na trave</span>
                                <span class="stat-value">${game.stats.home.on_target}</span>
                            </div>
                            <div class="stat-row">
                                <span class="stat-label">Escanteios</span>
                                <span class="stat-value">${game.stats.home.corners}</span>
                            </div>
                            <div class="stat-row">
                                <span class="stat-label">Passes</span>
                                <span class="stat-value">${game.stats.home.passes}</span>
                            </div>
                            <div class="stat-row">
                                <span class="stat-label">Acurácia</span>
                                <span class="stat-value">${game.stats.home.pass_accuracy}%</span>
                            </div>
                            <div class="stat-row">
                                <span class="stat-label">Faltas</span>
                                <span class="stat-value">${game.stats.home.fouls}</span>
                            </div>
                            <div class="stat-row">
                                <span class="stat-label">Amarelos</span>
                                <span class="stat-value">${game.stats.home.yellow_cards}</span>
                            </div>
                            <div class="stat-row">
                                <span class="stat-label">Vermelhos</span>
                                <span class="stat-value">${game.stats.home.red_cards}</span>
                            </div>
                        </div>

                        <div style="text-align: center;">
                            <div style="font-family: 'Playfair Display', serif; font-size: 32px; font-weight: 900; color: #1a1814; letter-spacing: 2px; margin-bottom: 12px;">
                                ${game.home_score !== null ? game.home_score + ' – ' + game.away_score : '–'}
                            </div>
                            <div style="font-size: 11px; color: #7a7268; text-transform: uppercase; letter-spacing: 1px;">${game.round}</div>
                        </div>

                        <div class="team-stats">
                            <h3>${game.away_team}</h3>
                            <div class="stat-row">
                                <span class="stat-label">Posse</span>
                                <div class="stat-bar-container" style="width: 60%;">
                                    <div class="stat-bar"><div class="stat-bar-fill" style="width: ${game.stats.away.possession}%"></div></div>
                                    <span class="stat-value">${game.stats.away.possession}%</span>
                                </div>
                            </div>
                            <div class="stat-row">
                                <span class="stat-label">Chutes</span>
                                <span class="stat-value">${game.stats.away.shots}</span>
                            </div>
                            <div class="stat-row">
                                <span class="stat-label">Na trave</span>
                                <span class="stat-value">${game.stats.away.on_target}</span>
                            </div>
                            <div class="stat-row">
                                <span class="stat-label">Escanteios</span>
                                <span class="stat-value">${game.stats.away.corners}</span>
                            </div>
                            <div class="stat-row">
                                <span class="stat-label">Passes</span>
                                <span class="stat-value">${game.stats.away.passes}</span>
                            </div>
                            <div class="stat-row">
                                <span class="stat-label">Acurácia</span>
                                <span class="stat-value">${game.stats.away.pass_accuracy}%</span>
                            </div>
                            <div class="stat-row">
                                <span class="stat-label">Faltas</span>
                                <span class="stat-value">${game.stats.away.fouls}</span>
                            </div>
                            <div class="stat-row">
                                <span class="stat-label">Amarelos</span>
                                <span class="stat-value">${game.stats.away.yellow_cards}</span>
                            </div>
                            <div class="stat-row">
                                <span class="stat-label">Vermelhos</span>
                                <span class="stat-value">${game.stats.away.red_cards}</span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }

        let lineupsHTML = '';
        if (game.lineups && game.lineups.home && game.lineups.home.length > 0) {
            lineupsHTML = `
                <div style="margin-top: 16px;">
                    <h4 style="font-size: 12px; color: #7a7268; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px;">Escalações</h4>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                        <div>
                            <h5 style="font-weight: 600; margin-bottom: 8px; color: #1a1814;">${game.home_team}</h5>
                            <ul style="list-style: none; font-size: 11px; color: #7a7268;">
                                ${game.lineups.home.map(player => `<li style="padding: 2px 0;">▪ ${player}</li>`).join('')}
                            </ul>
                        </div>
                        <div>
                            <h5 style="font-weight: 600; margin-bottom: 8px; color: #1a1814;">${game.away_team}</h5>
                            <ul style="list-style: none; font-size: 11px; color: #7a7268;">
                                ${game.lineups.away.map(player => `<li style="padding: 2px 0;">▪ ${player}</li>`).join('')}
                            </ul>
                        </div>
                    </div>
                </div>
            `;
        }

        modalBody.innerHTML = `
            <div style="text-align: center;">
                <h2 style="font-family: 'Playfair Display', serif; font-size: 18px; font-weight: 900; margin-bottom: 4px;">${game.home_team}</h2>
                <h2 style="font-family: 'Playfair Display', serif; font-size: 18px; font-weight: 900; margin-bottom: 12px;">vs ${game.away_team}</h2>
                <div style="font-size: 11px; color: #7a7268; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 16px;">${game.round} · ${game.date} ${game.time}</div>
            </div>
            ${statsHTML}
            ${lineupsHTML}
        `;

        modal.classList.remove('hidden');
    } catch (error) {
        console.error('Erro ao carregar detalhes do jogo:', error);
    }
}

function closeModal() {
    document.getElementById('game-modal').classList.add('hidden');
}

// ===== STATS - SELETOR E EXIBIÇÃO =====
function displayStatsSelector() {
    const container = document.getElementById('stats-container');

    if (allGames.length === 0) {
        container.innerHTML = '<p>Carregando jogos...</p>';
        return;
    }

    let html = '<div class="stat-match-selector">';
    
    allGames.forEach(game => {
        const isActive = selectedGame && selectedGame.id === game.id ? 'active' : '';
        html += `
            <button class="stat-match-btn ${isActive}" onclick="selectGameForStats('${game.id}')">
                ${game.home_team} vs ${game.away_team}
                <br><span style="font-size: 10px; color: #7a7268;">${game.date}</span>
            </button>
        `;
    });

    html += '</div>';

    if (selectedGame) {
        html += `
            <div class="stat-display">
                <div style="text-align: center; margin-bottom: 16px;">
                    <h3 style="font-family: 'Playfair Display', serif; font-size: 16px; font-weight: 900;">${selectedGame.home_team} vs ${selectedGame.away_team}</h3>
                    <p style="font-size: 11px; color: #7a7268; text-transform: uppercase; letter-spacing: 1px; margin-top: 4px;">${selectedGame.round}</p>
                </div>

                <div class="stat-teams">
                    <div class="team-stats">
                        <h3>${selectedGame.home_team}</h3>
                        ${renderStatRows(selectedGame.stats.home)}
                    </div>

                    <div style="text-align: center; border-left: 0.5px solid rgba(26,24,20,0.12); border-right: 0.5px solid rgba(26,24,20,0.12); padding: 0 12px;">
                        <div style="font-family: 'Playfair Display', serif; font-size: 36px; font-weight: 900; color: #1a1814; letter-spacing: 2px;">
                            ${selectedGame.home_score !== null ? selectedGame.home_score + ' – ' + selectedGame.away_score : '–'}
                        </div>
                    </div>

                    <div class="team-stats">
                        <h3>${selectedGame.away_team}</h3>
                        ${renderStatRows(selectedGame.stats.away)}
                    </div>
                </div>
            </div>
        `;
    }

    container.innerHTML = html;
}

function renderStatRows(stats) {
    return `
        <div class="stat-row">
            <span class="stat-label">Posse</span>
            <div class="stat-bar-container" style="width: 50%;">
                <div class="stat-bar"><div class="stat-bar-fill" style="width: ${stats.possession}%"></div></div>
                <span class="stat-value">${stats.possession}%</span>
            </div>
        </div>
        <div class="stat-row">
            <span class="stat-label">Chutes</span>
            <span class="stat-value">${stats.shots}</span>
        </div>
        <div class="stat-row">
            <span class="stat-label">Na trave</span>
            <span class="stat-value">${stats.on_target}</span>
        </div>
        <div class="stat-row">
            <span class="stat-label">Escanteios</span>
            <span class="stat-value">${stats.corners}</span>
        </div>
        <div class="stat-row">
            <span class="stat-label">Passes</span>
            <span class="stat-value">${stats.passes}</span>
        </div>
        <div class="stat-row">
            <span class="stat-label">Acurácia</span>
            <span class="stat-value">${stats.pass_accuracy}%</span>
        </div>
        <div class="stat-row">
            <span class="stat-label">Faltas</span>
            <span class="stat-value">${stats.fouls}</span>
        </div>
        <div class="stat-row">
            <span class="stat-label">Cartões Amarelos</span>
            <span class="stat-value">${stats.yellow_cards}</span>
        </div>
        <div class="stat-row">
            <span class="stat-label">Cartões Vermelhos</span>
            <span class="stat-value">${stats.red_cards}</span>
        </div>
    `;
}

function selectGameForStats(gameId) {
    const game = allGames.find(g => g.id === gameId);
    if (game) {
        selectedGame = game;
        displayStatsSelector();
    }
}

// Fechar modal ao clicar fora
document.addEventListener('click', (e) => {
    const modal = document.getElementById('game-modal');
    if (e.target === modal) {
        closeModal();
    }
});
