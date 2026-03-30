import { useState, useEffect } from "react";
import { F } from "../../config/firebase.ts";
import { styles as S, colors as K } from "../../config/theme.ts";
import { IcoPlay, IcoEye, IcoUsers, IcoBall, IcoCal } from "../../components/Icons.tsx";
import { TeamLogo, Scoreboard, Empty, Modal } from "../../components/UI.tsx";

const RESULTS = [
  { key: "1B", label: "Sencillo", color: "#22d3a8", icon: "🏏", type: "hit" },
  { key: "2B", label: "Doble", color: "#14b8a6", icon: "✌️", type: "hit" },
  { key: "3B", label: "Triple", color: "#6366f1", icon: "🔱", type: "hit" },
  { key: "HR", label: "Jonrón", color: "#f43f5e", icon: "💥", type: "hit" },
  { key: "BB", label: "Base/Bolas", color: "#60a5fa", icon: "👁", type: "walk" },
  { key: "HBP", label: "Golpeado", color: "#eab308", icon: "😤", type: "walk" },
  { key: "E", label: "Error", color: "#f97316", icon: "🫣", type: "error" },
  { key: "K", label: "Ponche", color: "#a78bfa", icon: "💨", type: "out" },
  { key: "OUT", label: "Out", color: "#64748b", icon: "❌", type: "out" },
  { key: "FLY", label: "Fly Out", color: "#64748b", icon: "🔼", type: "out" },
  { key: "GROUND", label: "Rodado Out", color: "#64748b", icon: "⬇️", type: "out" },
  { key: "DP", label: "Doble Play", color: "#dc2626", icon: "✖️✖️", type: "out" },
  { key: "SAC", label: "Sacrificio", color: "#a3a3a3", icon: "🎯", type: "out" },
];

// ═══ SCORER PAGE ═══
export function ScorerPage({ data, nav }: any) {
  const scheduled = data.games.filter((g: any) => g.status === "scheduled").sort((a: any, b: any) => (a.date || "").localeCompare(b.date || ""));
  const live = data.games.filter((g: any) => g.status === "live");
  const findTeam = (id: string) => data.teams.find((t: any) => t.id === id);

  return (
    <div style={S.sec}>
      <h2 style={S.secT}>⚾ Anotador</h2>

      {live.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <h3 style={{ fontWeight: 700, fontSize: 13, color: K.live, marginBottom: 10 }}>● En Curso</h3>
          {live.map((g: any) => {
            const aw = findTeam(g.awayTeamId), hm = findTeam(g.homeTeamId);
            return (
              <div key={g.id} style={{ ...S.card, padding: 14, marginBottom: 8, borderLeft: `3px solid ${K.live}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{aw?.name} {g.awayScore}-{g.homeScore} {hm?.name}</div>
                  <span style={{ fontSize: 11, color: K.muted }}>Ent {g.inning} {g.half === "top" ? "▲" : "▼"}</span>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  <button onClick={() => nav("scorer", "live", g.id)} style={{ ...S.btn("primary"), padding: "6px 12px", fontSize: 11 }}>Anotar</button>
                  <button onClick={() => nav("scorer", "watch", g.id)} style={{ ...S.btn("ghost"), padding: "6px 12px", fontSize: 11 }}><IcoEye size={14} /></button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <h3 style={{ fontWeight: 700, fontSize: 13, color: K.blue, marginBottom: 10 }}>📋 Juegos Programados</h3>
      {scheduled.length > 0 ? scheduled.map((g: any) => {
        const aw = findTeam(g.awayTeamId), hm = findTeam(g.homeTeamId);
        return (
          <div key={g.id} style={{ ...S.card, padding: 14, marginBottom: 8, border: `1px solid ${K.blue}33` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <div style={{ display: "flex", gap: 6 }}>
                <span style={S.badge(K.blue)}>{g.date}</span>
                {g.time && <span style={S.badge(K.accent)}>{g.time}</span>}
              </div>
              <button onClick={() => nav("scorer", "live", g.id)} style={{ ...S.btn("primary"), padding: "6px 14px", fontSize: 11 }}>
                <span style={{ display: "flex", alignItems: "center", gap: 4 }}><IcoPlay size={12} />Iniciar</span>
              </button>
            </div>
            <div style={{ display: "flex", justifyContent: "center", gap: 16, alignItems: "center" }}>
              <div style={{ textAlign: "center", flex: 1 }}><TeamLogo team={aw} size={36} /><div style={{ fontSize: 11, fontWeight: 700, marginTop: 4 }}>{aw?.name}</div></div>
              <span style={{ fontWeight: 900, color: K.muted }}>VS</span>
              <div style={{ textAlign: "center", flex: 1 }}><TeamLogo team={hm} size={36} /><div style={{ fontSize: 11, fontWeight: 700, marginTop: 4 }}>{hm?.name}</div></div>
            </div>
          </div>
        );
      }) : (
        <Empty icon={IcoCal} text="No hay juegos programados. Créalos en Calendario." action={() => nav("calendar")} actionLabel="Ir a Calendario" />
      )}
    </div>
  );
}

// ═══ LIVE GAME ═══
export function LiveGame({ data, id, nav }: any) {
  const [game, setGame] = useState<any>(null);
  const [showPlay, setShowPlay] = useState(false);
  const [showPitcher, setShowPitcher] = useState(false);
  const [playForm, setPlayForm] = useState({ playerId: "", result: "", ci: 0, ca: 0 });

  useEffect(() => { const u = F.onDoc("games", id!, setGame); return () => u && u(); }, [id]);

  if (!game) return <div style={{ ...S.sec, textAlign: "center", padding: 40 }}><IcoBall size={40} color={K.accent} style={{ animation: "spin 1.5s linear infinite", margin: "0 auto 12px" }} /></div>;

  const aw = data.teams.find((t: any) => t.id === game.awayTeamId);
  const hm = data.teams.find((t: any) => t.id === game.homeTeamId);
  const isTop = game.half === "top";
  const batTm = isTop ? aw : hm;
  const pitchTm = isTop ? hm : aw;
  const batLineup = isTop ? (game.awayLineup || []) : (game.homeLineup || []);
  const pitchLineup = isTop ? (game.homeLineup || []) : (game.awayLineup || []);
  const currentPitcher = game.currentPitcher || null;
  const up = async (u: any) => await F.set("games", id!, u);

  // ── SCHEDULED: Lineup setup ──
  if (game.status === "scheduled") {
    const awPlayers = data.players.filter((p: any) => p.teamId === game.awayTeamId);
    const hmPlayers = data.players.filter((p: any) => p.teamId === game.homeTeamId);

    const togglePlayer = async (playerId: string, team: "away" | "home") => {
      const key = team === "away" ? "awayLineup" : "homeLineup";
      const current = game[key] || [];
      const player = data.players.find((p: any) => p.id === playerId);
      if (!player) return;
      const entry = { id: playerId, name: player.name, number: player.number, position: player.position };
      const exists = current.find((p: any) => p.id === playerId);
      if (exists) await up({ [key]: current.filter((p: any) => p.id !== playerId) });
      else await up({ [key]: [...current, entry] });
    };

    const startGame = async () => {
      if (game.status === "scheduled") await up({ status: "live" });
    };

    return (
      <div style={S.sec}>
        <h2 style={S.secT}>Preparar Juego</h2>
        <div style={{ ...S.card, padding: 16, marginBottom: 16, background: `linear-gradient(135deg, ${K.accentDk}, ${K.card})` }}>
          <div style={{ display: "flex", justifyContent: "center", gap: 20, alignItems: "center" }}>
            <div style={{ textAlign: "center" }}><TeamLogo team={aw} size={44} /><div style={{ fontSize: 11, fontWeight: 700, color: K.text, marginTop: 4 }}>{aw?.name}</div></div>
            <span style={{ fontWeight: 900, fontSize: 18, color: K.muted }}>VS</span>
            <div style={{ textAlign: "center" }}><TeamLogo team={hm} size={44} /><div style={{ fontSize: 11, fontWeight: 700, color: K.text, marginTop: 4 }}>{hm?.name}</div></div>
          </div>
        </div>

        {[{ label: "Visitante", team: aw, players: awPlayers, lineup: game.awayLineup || [], side: "away" as const },
          { label: "Local", team: hm, players: hmPlayers, lineup: game.homeLineup || [], side: "home" as const }].map(({ label, team, players, lineup, side }) => (
          <div key={side} style={{ ...S.card, marginBottom: 12, overflow: "hidden" }}>
            <div style={{ background: team?.color || K.accent, padding: "8px 14px", display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontWeight: 900, fontSize: 12, color: "#fff" }}>{label}: {team?.name}</span>
              <span style={{ fontSize: 10, color: "rgba(255,255,255,.7)", fontWeight: 700 }}>{lineup.length} jugadores</span>
            </div>
            <div style={{ padding: 10 }}>
              {players.length > 0 ? players.map((p: any) => {
                const inLineup = lineup.find((l: any) => l.id === p.id);
                return (
                  <div key={p.id} onClick={() => togglePlayer(p.id, side)}
                    style={{ display: "flex", alignItems: "center", padding: "8px 6px", borderBottom: `1px solid ${K.border}`, cursor: "pointer", background: inLineup ? `${K.accent}11` : "transparent", borderRadius: 8, marginBottom: 2 }}>
                    <div style={{ width: 20, height: 20, borderRadius: 6, border: `2px solid ${inLineup ? K.accent : K.border}`, background: inLineup ? K.accent : "transparent", display: "flex", alignItems: "center", justifyContent: "center", marginRight: 10, fontSize: 12, color: "#fff", fontWeight: 900 }}>
                      {inLineup ? "✓" : ""}
                    </div>
                    <span style={{ fontWeight: 800, fontSize: 13, color: K.muted, width: 28 }}>#{p.number || "—"}</span>
                    <span style={{ fontWeight: 700, fontSize: 13, flex: 1 }}>{p.name}</span>
                    <span style={{ fontSize: 10, color: K.muted }}>{p.position}</span>
                  </div>
                );
              }) : <p style={{ color: K.muted, fontSize: 12, textAlign: "center", padding: 10 }}>Sin jugadores registrados</p>}
            </div>
          </div>
        ))}

        <button onClick={startGame} style={{ ...S.btn("primary"), width: "100%", padding: 16, fontSize: 15 }}>
          <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}><IcoPlay size={18} />INICIAR JUEGO</span>
        </button>
      </div>
    );
  }

  // ── LIVE: Scoring ──
  const registerPlay = async () => {
    if (!playForm.playerId || !playForm.result) return;
    const player = [...(game.awayLineup || []), ...(game.homeLineup || [])].find((p: any) => p.id === playForm.playerId);
    const resultInfo = RESULTS.find(r => r.key === playForm.result);
    const play: any = {
      playerId: playForm.playerId, playerName: player?.name || "?",
      teamId: isTop ? game.awayTeamId : game.homeTeamId,
      team: isTop ? "away" : "home",
      result: playForm.result, ci: Number(playForm.ci) || 0, ca: Number(playForm.ca) || 0,
      pitcherId: currentPitcher?.id || null, pitcherName: currentPitcher?.name || null,
      inning: game.inning, half: game.half, timestamp: Date.now(),
    };

    const plays = [...(game.plays || []), play];
    const updates: any = { plays };
    const isOut = resultInfo?.type === "out";
    const isDP = playForm.result === "DP";

    // Runs scored
    const totalRuns = Number(playForm.ci) || 0;
    if (totalRuns > 0) {
      const scoreKey = isTop ? "awayScore" : "homeScore";
      const inningsKey = isTop ? "awayInnings" : "homeInnings";
      const ni = [...(game[inningsKey] || [])];
      ni[game.inning - 1] = (ni[game.inning - 1] || 0) + totalRuns;
      updates[scoreKey] = (game[scoreKey] || 0) + totalRuns;
      updates[inningsKey] = ni;
    }

    // Outs
    if (isOut) {
      let newOuts = (game.outs || 0) + (isDP ? 2 : 1);
      if (newOuts >= 3) {
        updates.outs = 0;
        updates.bases = [false, false, false];
        if (game.half === "top") {
          updates.half = "bottom";
          const ai = [...(game.awayInnings || [])]; if (ai[game.inning - 1] === null) ai[game.inning - 1] = 0; updates.awayInnings = ai;
        } else {
          const hi = [...(game.homeInnings || [])]; if (hi[game.inning - 1] === null) hi[game.inning - 1] = 0; updates.homeInnings = hi;
          const ni = game.inning + 1; updates.half = "top"; updates.inning = ni;
          if (ni > (game.totalInnings || 7)) { await finishGame(plays); return; }
        }
      } else { updates.outs = newOuts; }
    }

    await up(updates);
    setPlayForm({ playerId: "", result: "", ci: 0, ca: 0 });
    setShowPlay(false);
  };

  const setPitcher = async (p: any) => {
    await up({ currentPitcher: { id: p.id, name: p.name, number: p.number } });
    setShowPitcher(false);
  };

  const finishGame = async (plays: any[]) => {
    await up({ status: "final" });
    // Team records
    if (aw) { const u = game.awayScore > game.homeScore ? { wins: (aw.wins || 0) + 1 } : game.awayScore < game.homeScore ? { losses: (aw.losses || 0) + 1 } : { draws: (aw.draws || 0) + 1 }; await F.set("teams", aw.id, u); }
    if (hm) { const u = game.homeScore > game.awayScore ? { wins: (hm.wins || 0) + 1 } : game.homeScore < game.awayScore ? { losses: (hm.losses || 0) + 1 } : { draws: (hm.draws || 0) + 1 }; await F.set("teams", hm.id, u); }

    // ── Batting stats ──
    const batAgg: Record<string, any> = {};
    plays.forEach((p: any) => {
      if (!p.playerId) return;
      if (!batAgg[p.playerId]) batAgg[p.playerId] = { VB: 0, H: 0, "2B": 0, "3B": 0, HR: 0, CI: 0, CA: 0, BB: 0, K: 0, BR: 0 };
      const s = batAgg[p.playerId];
      if (["1B", "2B", "3B", "HR"].includes(p.result)) { s.VB++; s.H++; if (p.result === "2B") s["2B"]++; if (p.result === "3B") s["3B"]++; if (p.result === "HR") s.HR++; }
      else if (["BB", "HBP"].includes(p.result)) { s.BB++; }
      else if (["OUT", "FLY", "GROUND", "K", "DP", "SAC"].includes(p.result)) { s.VB++; if (p.result === "K") s.K++; }
      else if (p.result === "E") { s.VB++; s.H++; } // reached on error counts as AB
      s.CI += (p.ci || 0);
      s.CA += (p.ca || 0);
    });

    for (const [pid, gs] of Object.entries(batAgg) as any) {
      const pl = data.players.find((p: any) => p.id === pid);
      if (!pl) continue;
      const b = pl.batting || { JJ: 0, VB: 0, H: 0, "2B": 0, "3B": 0, HR: 0, CI: 0, CA: 0, BB: 0, K: 0, BR: 0 };
      await F.set("players", pid, { batting: {
        JJ: (b.JJ || 0) + 1, VB: (b.VB || 0) + gs.VB, H: (b.H || 0) + gs.H,
        "2B": (b["2B"] || 0) + gs["2B"], "3B": (b["3B"] || 0) + gs["3B"],
        HR: (b.HR || 0) + gs.HR, CI: (b.CI || 0) + gs.CI, CA: (b.CA || 0) + gs.CA,
        BB: (b.BB || 0) + gs.BB, K: (b.K || 0) + gs.K, BR: (b.BR || 0),
      }});
    }

    // ── Pitching stats ──
    const pitAgg: Record<string, any> = {};
    plays.forEach((p: any) => {
      if (!p.pitcherId) return;
      if (!pitAgg[p.pitcherId]) pitAgg[p.pitcherId] = { batsFaced: 0, H: 0, BB: 0, K: 0, CL: 0, outs: 0 };
      const s = pitAgg[p.pitcherId];
      s.batsFaced++;
      if (["1B", "2B", "3B", "HR"].includes(p.result)) s.H++;
      if (["BB", "HBP"].includes(p.result)) s.BB++;
      if (p.result === "K") s.K++;
      if (["OUT", "FLY", "GROUND", "K", "SAC"].includes(p.result)) s.outs++;
      if (p.result === "DP") s.outs += 2;
      s.CL += (p.ci || 0);
    });

    for (const [pid, gs] of Object.entries(pitAgg) as any) {
      const pl = data.players.find((p: any) => p.id === pid);
      if (!pl) continue;
      const pt = pl.pitching || { JJ: 0, IL: 0, H: 0, CL: 0, BB: 0, K: 0, G: 0, P: 0, JC: 0 };
      const inningsThisGame = Math.floor(gs.outs / 3) + (gs.outs % 3) / 10;
      await F.set("players", pid, { pitching: {
        JJ: (pt.JJ || 0) + 1, IL: parseFloat(((pt.IL || 0) + inningsThisGame).toFixed(1)),
        H: (pt.H || 0) + gs.H, CL: (pt.CL || 0) + gs.CL,
        BB: (pt.BB || 0) + gs.BB, K: (pt.K || 0) + gs.K,
        G: pt.G || 0, P: pt.P || 0, JC: pt.JC || 0,
      }});
    }

    nav("home");
  };

  const recentPlays = [...(game.plays || [])].reverse().slice(0, 8);

  return (
    <div style={S.sec}>
      <Scoreboard game={game} aw={aw} hm={hm} isTop={isTop} batTm={batTm} />

      {/* Current pitcher indicator */}
      <div style={{ ...S.card, padding: "10px 14px", marginBottom: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <span style={{ fontSize: 10, fontWeight: 700, color: K.muted }}>LANZADOR ({pitchTm?.abbr})</span>
          <div style={{ fontWeight: 800, fontSize: 14, color: currentPitcher ? K.text : K.red, marginTop: 2 }}>
            {currentPitcher ? `#${currentPitcher.number || "?"} ${currentPitcher.name}` : "⚠️ Sin asignar"}
          </div>
        </div>
        <button onClick={() => setShowPitcher(true)} style={{ ...S.btn("ghost"), padding: "6px 12px", fontSize: 11 }}>
          {currentPitcher ? "Cambiar" : "Asignar"}
        </button>
      </div>

      {/* Main action */}
      <button onClick={() => setShowPlay(true)} style={{ ...S.btn("primary"), width: "100%", padding: 16, fontSize: 15, borderRadius: 14, marginBottom: 12 }}>
        <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>🏏 Registrar Jugada</span>
      </button>

      {/* Quick buttons */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 14 }}>
        <button onClick={async () => {
          let o = (game.outs || 0) + 1;
          if (o >= 3) { const u: any = { outs: 0, bases: [false, false, false] }; if (game.half === "top") { u.half = "bottom"; const ai = [...(game.awayInnings || [])]; if (ai[game.inning - 1] === null) ai[game.inning - 1] = 0; u.awayInnings = ai; } else { const hi = [...(game.homeInnings || [])]; if (hi[game.inning - 1] === null) hi[game.inning - 1] = 0; u.homeInnings = hi; u.inning = game.inning + 1; u.half = "top"; if (game.inning + 1 > (game.totalInnings || 7)) { await finishGame(game.plays || []); return; } } await up(u); }
          else await up({ outs: o });
        }} style={{ padding: 12, borderRadius: 12, border: `2px solid ${K.red}`, background: "transparent", color: K.red, fontWeight: 700, fontSize: 12, cursor: "pointer" }}>+ Out</button>

        <button onClick={async () => { const k = isTop ? "awayScore" : "homeScore"; const ik = isTop ? "awayInnings" : "homeInnings"; const ni = [...(game[ik] || [])]; ni[game.inning - 1] = (ni[game.inning - 1] || 0) + 1; await up({ [k]: (game[k] || 0) + 1, [ik]: ni }); }}
          style={{ padding: 12, borderRadius: 12, border: `2px solid ${K.accent}`, background: "transparent", color: K.accent, fontWeight: 700, fontSize: 12, cursor: "pointer" }}>+ Carrera</button>

        <button onClick={async () => { const bs = [...(game.bases || [false, false, false])]; const i = bs.findIndex((b: boolean) => !b); if (i >= 0) bs[i] = true; await up({ bases: bs }); }}
          style={{ padding: 12, borderRadius: 12, border: `2px solid ${K.yellow}`, background: "transparent", color: K.yellow, fontWeight: 700, fontSize: 12, cursor: "pointer" }}>+ Base</button>
      </div>

      {/* Bases */}
      <div style={{ ...S.card, padding: 12, marginBottom: 14 }}>
        <div style={{ fontSize: 10, fontWeight: 700, color: K.muted, marginBottom: 6 }}>BASES</div>
        <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
          {["1ra", "2da", "3ra"].map((l, i) => (
            <button key={i} onClick={async () => { const bs = [...(game.bases || [false, false, false])]; bs[i] = !bs[i]; await up({ bases: bs }); }}
              style={{ padding: "8px 16px", borderRadius: 10, border: `2px solid ${game.bases?.[i] ? K.yellow : K.border}`, background: game.bases?.[i] ? K.yellow + "22" : "transparent", color: game.bases?.[i] ? K.yellow : K.muted, fontWeight: 700, fontSize: 12, cursor: "pointer" }}>
              {l} {game.bases?.[i] ? "●" : "○"}
            </button>
          ))}
        </div>
      </div>

      {/* Recent plays */}
      {recentPlays.length > 0 && (
        <div style={{ ...S.card, marginBottom: 14 }}>
          <div style={{ background: K.accentDk, padding: "8px 14px" }}><span style={{ fontWeight: 900, fontSize: 11, color: K.accent }}>📋 ÚLTIMAS JUGADAS</span></div>
          <div style={{ padding: 8 }}>
            {recentPlays.map((p: any, i: number) => {
              const r = RESULTS.find(x => x.key === p.result);
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 4px", borderBottom: i < recentPlays.length - 1 ? `1px solid ${K.border}` : "none", fontSize: 12 }}>
                  <span>{r?.icon || "⚾"}</span>
                  <span style={{ fontWeight: 700, flex: 1 }}>{p.playerName}</span>
                  <span style={{ ...S.badge(r?.color || K.muted), fontSize: 9 }}>{r?.label || p.result}</span>
                  {p.ci > 0 && <span style={{ fontSize: 10, color: K.accent, fontWeight: 700 }}>+{p.ci}CI</span>}
                  {p.pitcherName && <span style={{ fontSize: 9, color: K.muted }}>vs {p.pitcherName}</span>}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <button onClick={() => { if (confirm("¿Finalizar?")) finishGame(game.plays || []); }} style={{ ...S.btn("danger"), width: "100%", padding: 14 }}>Finalizar Juego</button>

      {/* ═══ PLAY MODAL ═══ */}
      {showPlay && (
        <Modal title="Registrar Jugada" onClose={() => setShowPlay(false)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {/* Batter */}
            <div>
              <label style={S.label}>Bateador ({batTm?.name})</label>
              <div style={{ display: "flex", flexDirection: "column", gap: 4, maxHeight: 150, overflow: "auto" }}>
                {batLineup.length > 0 ? batLineup.map((p: any) => (
                  <button key={p.id} onClick={() => setPlayForm({ ...playForm, playerId: p.id })}
                    style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", borderRadius: 10, border: `2px solid ${playForm.playerId === p.id ? K.accent : K.border}`, background: playForm.playerId === p.id ? `${K.accent}11` : K.input, cursor: "pointer", textAlign: "left" }}>
                    <span style={{ fontWeight: 800, fontSize: 12, color: K.muted }}>#{p.number}</span>
                    <span style={{ fontWeight: 700, fontSize: 13, flex: 1 }}>{p.name}</span>
                    <span style={{ fontSize: 10, color: K.muted }}>{p.position}</span>
                  </button>
                )) : (
                  <select style={{ ...S.select, width: "100%" }} value={playForm.playerId} onChange={(e: any) => setPlayForm({ ...playForm, playerId: e.target.value })}>
                    <option value="">Seleccionar</option>
                    {data.players.filter((p: any) => p.teamId === (isTop ? game.awayTeamId : game.homeTeamId)).map((p: any) => (
                      <option key={p.id} value={p.id}>#{p.number} {p.name}</option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            {/* Result */}
            <div>
              <label style={S.label}>Resultado</label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
                {RESULTS.map(r => (
                  <button key={r.key} onClick={() => setPlayForm({ ...playForm, result: r.key })}
                    style={{ padding: "8px 4px", borderRadius: 10, border: `2px solid ${playForm.result === r.key ? r.color : K.border}`, background: playForm.result === r.key ? `${r.color}22` : K.input, cursor: "pointer", textAlign: "center" }}>
                    <div style={{ fontSize: 14 }}>{r.icon}</div>
                    <div style={{ fontSize: 8, fontWeight: 700, color: playForm.result === r.key ? r.color : K.muted, marginTop: 2 }}>{r.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* CI + CA */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <label style={S.label}>Carreras Impulsadas (CI)</label>
                <div style={{ display: "flex", gap: 4 }}>
                  {[0, 1, 2, 3, 4].map(n => <button key={n} onClick={() => setPlayForm({ ...playForm, ci: n })} style={S.tab(playForm.ci === n)}>{n}</button>)}
                </div>
              </div>
              <div>
                <label style={S.label}>Carreras Anotadas (CA)</label>
                <div style={{ display: "flex", gap: 4 }}>
                  {[0, 1].map(n => <button key={n} onClick={() => setPlayForm({ ...playForm, ca: n })} style={S.tab(playForm.ca === n)}>{n}</button>)}
                </div>
              </div>
            </div>

            {/* Pitcher info */}
            {currentPitcher && (
              <div style={{ padding: "8px 12px", borderRadius: 10, background: K.input, display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 10, color: K.muted }}>Lanzador:</span>
                <span style={{ fontWeight: 700, fontSize: 12 }}>#{currentPitcher.number} {currentPitcher.name}</span>
              </div>
            )}

            <button onClick={registerPlay} style={{ ...S.btn("primary"), width: "100%", marginTop: 4 }}
              disabled={!playForm.playerId || !playForm.result}>Registrar</button>
          </div>
        </Modal>
      )}

      {/* ═══ PITCHER MODAL ═══ */}
      {showPitcher && (
        <Modal title={`Seleccionar Lanzador (${pitchTm?.name})`} onClose={() => setShowPitcher(false)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {pitchLineup.map((p: any) => (
              <button key={p.id} onClick={() => setPitcher(p)}
                style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 12px", borderRadius: 10, border: `2px solid ${currentPitcher?.id === p.id ? K.accent : K.border}`, background: currentPitcher?.id === p.id ? `${K.accent}11` : K.input, cursor: "pointer", textAlign: "left" }}>
                <span style={{ fontWeight: 800, fontSize: 12, color: K.muted }}>#{p.number}</span>
                <span style={{ fontWeight: 700, fontSize: 14, flex: 1 }}>{p.name}</span>
                {currentPitcher?.id === p.id && <span style={S.badge(K.accent)}>Actual</span>}
              </button>
            ))}
            {pitchLineup.length === 0 && <p style={{ color: K.muted, textAlign: "center", padding: 10 }}>Sin jugadores en lineup</p>}
          </div>
        </Modal>
      )}
    </div>
  );
}

// ═══ WATCH GAME ═══
export function WatchGame({ data, id, nav }: any) {
  const [game, setGame] = useState<any>(null);
  useEffect(() => { const u = F.onDoc("games", id!, setGame); return () => u && u(); }, [id]);
  if (!game) return <div style={{ ...S.sec, textAlign: "center", padding: 40 }}><IcoBall size={40} color={K.accent} style={{ animation: "spin 1.5s linear infinite", margin: "0 auto 12px" }} /></div>;

  const aw = data.teams.find((t: any) => t.id === game.awayTeamId);
  const hm = data.teams.find((t: any) => t.id === game.homeTeamId);
  const isTop = game.half === "top";
  const batTm = isTop ? aw : hm;
  const recentPlays = [...(game.plays || [])].reverse().slice(0, 12);

  if (game.status === "final") return (
    <div style={S.sec}><div style={{ ...S.card, padding: 24, textAlign: "center" }}>
      <span style={{ fontSize: 40, display: "block", marginBottom: 12 }}>🏆</span>
      <h2 style={{ fontWeight: 900, fontSize: 22, marginBottom: 8 }}>Juego Finalizado</h2>
      <div style={{ display: "flex", justifyContent: "center", gap: 20, marginBottom: 16 }}>
        {[{ t: aw, s: game.awayScore, o: game.homeScore }, { t: hm, s: game.homeScore, o: game.awayScore }].map((x, i) => (
          <div key={i} style={{ textAlign: "center" }}><TeamLogo team={x.t} size={48} />
            <div style={{ fontWeight: 700, fontSize: 13, marginTop: 4 }}>{x.t?.name}</div>
            <div style={{ fontWeight: 900, fontSize: 32, color: x.s > x.o ? K.accent : K.dim }}>{x.s}</div></div>
        ))}
      </div>
      <button onClick={() => nav("calendar", "boxscore", id)} style={{ ...S.btn("ghost"), width: "100%", marginBottom: 8 }}>Ver Box Score</button>
      <button onClick={() => nav("home")} style={S.btn("primary")}>Volver</button>
    </div></div>
  );

  return (
    <div style={S.sec}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 14 }}>
        <span style={{ ...S.badge(K.live), animation: "pulse 2s infinite" }}>● EN VIVO</span>
      </div>
      <Scoreboard game={game} aw={aw} hm={hm} isTop={isTop} batTm={batTm} />
      {recentPlays.length > 0 && (
        <div style={{ ...S.card }}>
          <div style={{ background: K.accentDk, padding: "8px 14px" }}><span style={{ fontWeight: 900, fontSize: 11, color: K.accent }}>📋 JUGADA A JUGADA</span></div>
          <div style={{ padding: 8 }}>
            {recentPlays.map((p: any, i: number) => {
              const r = RESULTS.find(x => x.key === p.result);
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 4px", borderBottom: i < recentPlays.length - 1 ? `1px solid ${K.border}` : "none" }}>
                  <span>{r?.icon || "⚾"}</span>
                  <span style={{ fontWeight: 700, fontSize: 12, flex: 1 }}>{p.playerName}</span>
                  <span style={{ ...S.badge(r?.color || K.muted), fontSize: 9 }}>{r?.label || p.result}</span>
                  {p.ci > 0 && <span style={{ fontSize: 10, color: K.accent, fontWeight: 700 }}>+{p.ci}CI</span>}
                  <span style={{ fontSize: 9, color: K.muted }}>E{p.inning}{p.half === "top" ? "▲" : "▼"}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
      <div style={{ ...S.card, padding: 20, textAlign: "center", marginTop: 14 }}>
        <IcoEye size={28} color={K.accent} style={{ margin: "0 auto 10px" }} />
        <p style={{ color: K.dim, fontSize: 14 }}>Se actualiza automáticamente</p>
      </div>
    </div>
  );
}