from flask import Flask, render_template, jsonify, request
from flask_cors import CORS
from datetime import datetime, timedelta
import json

app = Flask(__name__)
CORS(app)

# Database simulado com dados reais dos jogos
games_data = {
    "champions_league": [
        {
            "id": "cl_1",
            "league": "UEFA Champions League",
            "flag": "⭐",
            "home_team": "PSG",
            "away_team": "Bayern Munich",
            "home_logo": "🔵",
            "away_logo": "🔴",
            "home_score": None,
            "away_score": None,
            "date": "2026-04-28",
            "time": "19:00",
            "status": "scheduled",
            "round": "Semifinal · 1ª Mão",
            "probabilities": {"home": 42.2, "draw": 24.3, "away": 33.5},
            "stats": {
                "home": {
                    "possession": 52,
                    "shots": 8,
                    "on_target": 3,
                    "corners": 5,
                    "fouls": 12,
                    "passes": 389,
                    "pass_accuracy": 87,
                    "yellow_cards": 2,
                    "red_cards": 0
                },
                "away": {
                    "possession": 48,
                    "shots": 6,
                    "on_target": 2,
                    "corners": 4,
                    "fouls": 11,
                    "passes": 348,
                    "pass_accuracy": 84,
                    "yellow_cards": 1,
                    "red_cards": 0
                }
            },
            "events": [],
            "lineups": {
                "home": ["Donnarumma", "Hakimi", "Ramos", "Hernández", "Kimpembe", "Vitinha", "Verratti", "Mbappé", "Neymar", "Cavani", "Savić"],
                "away": ["Neuer", "Sule", "Upamecano", "Guerreiro", "Davies", "Kimmich", "Leroy Sane", "Jamal Musiala", "Coman", "Serge Gnabry", "Kane"]
            }
        },
        {
            "id": "cl_2",
            "league": "UEFA Champions League",
            "flag": "⭐",
            "home_team": "Atlético Madrid",
            "away_team": "Arsenal",
            "home_logo": "🔴",
            "away_logo": "🔴",
            "home_score": None,
            "away_score": None,
            "date": "2026-04-29",
            "time": "19:00",
            "status": "scheduled",
            "round": "Semifinal · 1ª Mão",
            "probabilities": {"home": 33.3, "draw": 28.8, "away": 37.9},
            "stats": {
                "home": {
                    "possession": 45,
                    "shots": 7,
                    "on_target": 2,
                    "corners": 3,
                    "fouls": 14,
                    "passes": 334,
                    "pass_accuracy": 81,
                    "yellow_cards": 3,
                    "red_cards": 0
                },
                "away": {
                    "possession": 55,
                    "shots": 9,
                    "on_target": 4,
                    "corners": 6,
                    "fouls": 10,
                    "passes": 412,
                    "pass_accuracy": 88,
                    "yellow_cards": 1,
                    "red_cards": 0
                }
            },
            "events": [],
            "lineups": {
                "home": ["Oblak", "Molina", "Giménez", "Savić", "Reinildo", "Barrios", "Koke", "Carrasco", "Simeone", "Griezmann", "Morata"],
                "away": ["Ramsdale", "White", "Gabriel", "Tierney", "Dalot", "Xhaka", "Partey", "Saka", "Martinelli", "Odegaard", "Jesus"]
            }
        }
    ],
    "premier_league": [
        {
            "id": "epl_1",
            "league": "Premier League",
            "flag": "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
            "home_team": "Brighton",
            "away_team": "Chelsea",
            "home_logo": "🔵",
            "away_logo": "🔵",
            "home_score": None,
            "away_score": None,
            "date": "2026-04-21",
            "time": "19:00",
            "status": "scheduled",
            "round": "Rodada 35",
            "probabilities": {"home": 38.4, "draw": 26.6, "away": 35},
            "stats": {
                "home": {
                    "possession": 48,
                    "shots": 11,
                    "on_target": 4,
                    "corners": 7,
                    "fouls": 13,
                    "passes": 435,
                    "pass_accuracy": 83,
                    "yellow_cards": 2,
                    "red_cards": 0
                },
                "away": {
                    "possession": 52,
                    "shots": 13,
                    "on_target": 5,
                    "corners": 8,
                    "fouls": 11,
                    "passes": 478,
                    "pass_accuracy": 86,
                    "yellow_cards": 1,
                    "red_cards": 0
                }
            },
            "events": [],
            "lineups": {"home": [], "away": []}
        },
        {
            "id": "epl_2",
            "league": "Premier League",
            "flag": "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
            "home_team": "Burnley",
            "away_team": "Manchester City",
            "home_logo": "🔴",
            "away_logo": "🔵",
            "home_score": None,
            "away_score": None,
            "date": "2026-04-22",
            "time": "19:00",
            "status": "scheduled",
            "round": "Rodada 35",
            "probabilities": {"home": 5, "draw": 9.8, "away": 85.2},
            "stats": {
                "home": {
                    "possession": 35,
                    "shots": 5,
                    "on_target": 1,
                    "corners": 2,
                    "fouls": 16,
                    "passes": 312,
                    "pass_accuracy": 78,
                    "yellow_cards": 2,
                    "red_cards": 0
                },
                "away": {
                    "possession": 65,
                    "shots": 18,
                    "on_target": 8,
                    "corners": 10,
                    "fouls": 9,
                    "passes": 587,
                    "pass_accuracy": 91,
                    "yellow_cards": 1,
                    "red_cards": 0
                }
            },
            "events": [],
            "lineups": {"home": [], "away": []}
        }
    ],
    "la_liga": [
        {
            "id": "laliga_1",
            "league": "La Liga",
            "flag": "🇪🇸",
            "home_team": "Real Madrid",
            "away_team": "Alavés",
            "home_logo": "⚪",
            "away_logo": "🔵",
            "home_score": None,
            "away_score": None,
            "date": "2026-04-21",
            "time": "19:30",
            "status": "scheduled",
            "round": "Rodada 33",
            "probabilities": {"home": 79.3, "draw": 12.9, "away": 7.8},
            "stats": {
                "home": {
                    "possession": 68,
                    "shots": 19,
                    "on_target": 8,
                    "corners": 11,
                    "fouls": 8,
                    "passes": 612,
                    "pass_accuracy": 92,
                    "yellow_cards": 0,
                    "red_cards": 0
                },
                "away": {
                    "possession": 32,
                    "shots": 4,
                    "on_target": 1,
                    "corners": 2,
                    "fouls": 14,
                    "passes": 268,
                    "pass_accuracy": 76,
                    "yellow_cards": 2,
                    "red_cards": 0
                }
            },
            "events": [],
            "lineups": {"home": [], "away": []}
        },
        {
            "id": "laliga_2",
            "league": "La Liga",
            "flag": "🇪🇸",
            "home_team": "Barcelona",
            "away_team": "Celta de Vigo",
            "home_logo": "🔵",
            "away_logo": "🔵",
            "home_score": None,
            "away_score": None,
            "date": "2026-04-22",
            "time": "19:30",
            "status": "scheduled",
            "round": "Rodada 33",
            "probabilities": {"home": 79, "draw": 12.5, "away": 8.5},
            "stats": {
                "home": {
                    "possession": 67,
                    "shots": 18,
                    "on_target": 7,
                    "corners": 10,
                    "fouls": 9,
                    "passes": 598,
                    "pass_accuracy": 91,
                    "yellow_cards": 1,
                    "red_cards": 0
                },
                "away": {
                    "possession": 33,
                    "shots": 5,
                    "on_target": 1,
                    "corners": 3,
                    "fouls": 13,
                    "passes": 287,
                    "pass_accuracy": 77,
                    "yellow_cards": 2,
                    "red_cards": 0
                }
            },
            "events": [],
            "lineups": {"home": [], "away": []}
        }
    ],
    "bundesliga": [
        {
            "id": "bund_1",
            "league": "Bundesliga",
            "flag": "🇩🇪",
            "home_team": "Mainz",
            "away_team": "Bayern Munich",
            "home_logo": "🔴",
            "away_logo": "🔴",
            "home_score": None,
            "away_score": None,
            "date": "2026-04-25",
            "time": "10:30",
            "status": "scheduled",
            "round": "Rodada 31",
            "probabilities": {"home": 20.5, "draw": 20.6, "away": 58.9},
            "stats": {
                "home": {
                    "possession": 38,
                    "shots": 6,
                    "on_target": 1,
                    "corners": 3,
                    "fouls": 15,
                    "passes": 334,
                    "pass_accuracy": 79,
                    "yellow_cards": 2,
                    "red_cards": 0
                },
                "away": {
                    "possession": 62,
                    "shots": 17,
                    "on_target": 7,
                    "corners": 9,
                    "fouls": 10,
                    "passes": 556,
                    "pass_accuracy": 90,
                    "yellow_cards": 1,
                    "red_cards": 0
                }
            },
            "events": [],
            "lineups": {"home": [], "away": []}
        },
        {
            "id": "bund_2",
            "league": "Bundesliga",
            "flag": "🇩🇪",
            "home_team": "Borussia Dortmund",
            "away_team": "SC Freiburg",
            "home_logo": "🟡",
            "away_logo": "🔴",
            "home_score": None,
            "away_score": None,
            "date": "2026-04-26",
            "time": "12:30",
            "status": "scheduled",
            "round": "Rodada 31",
            "probabilities": {"home": 69.6, "draw": 17.9, "away": 12.5},
            "stats": {
                "home": {
                    "possession": 61,
                    "shots": 15,
                    "on_target": 6,
                    "corners": 8,
                    "fouls": 11,
                    "passes": 534,
                    "pass_accuracy": 88,
                    "yellow_cards": 1,
                    "red_cards": 0
                },
                "away": {
                    "possession": 39,
                    "shots": 7,
                    "on_target": 2,
                    "corners": 4,
                    "fouls": 13,
                    "passes": 342,
                    "pass_accuracy": 81,
                    "yellow_cards": 2,
                    "red_cards": 0
                }
            },
            "events": [],
            "lineups": {"home": [], "away": []}
        }
    ]
}

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/games/<league>')
def get_games(league):
    """Retorna os jogos de uma liga específica"""
    if league in games_data:
        return jsonify(games_data[league])
    return jsonify({"error": "Liga não encontrada"}), 404

@app.route('/api/games')
def get_all_games():
    """Retorna todos os jogos de todas as ligas"""
    all_games = []
    for league_games in games_data.values():
        all_games.extend(league_games)
    # Ordena por data
    all_games.sort(key=lambda x: x['date'] + ' ' + x['time'])
    return jsonify(all_games)

@app.route('/api/game/<game_id>')
def get_game_detail(game_id):
    """Retorna os detalhes de um jogo específico"""
    for league_games in games_data.values():
        for game in league_games:
            if game['id'] == game_id:
                return jsonify(game)
    return jsonify({"error": "Jogo não encontrado"}), 404

@app.route('/api/stats/<game_id>')
def get_game_stats(game_id):
    """Retorna as estatísticas de um jogo"""
    for league_games in games_data.values():
        for game in league_games:
            if game['id'] == game_id:
                return jsonify(game['stats'])
    return jsonify({"error": "Estatísticas não encontradas"}), 404

if __name__ == '__main__':
    app.run(debug=True, host='localhost', port=5000)
