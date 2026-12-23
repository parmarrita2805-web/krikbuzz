import React, { useEffect, useState } from 'react';

export function ballChipClass(ball) {
  const label = typeof ball === 'string' ? ball : ball?.label;
  if (label === 'W') return 'wicket';
  if (label === '6') return 'six';
  if (label === '4') return 'four';
  if (label === 'WD' || label === 'NB') return 'extra';
  if (label === '0') return '';
  return 'run';
}

export default function ScoreboardHeader({ scorecard }) {
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    if (!scorecard) return;
    setFlash(true);
    const t = setTimeout(() => setFlash(false), 450);
    return () => clearTimeout(t);
  }, [scorecard?.lastSeq]);

  if (!scorecard) {
    return (
      <section className="scoreboard" aria-busy="true" aria-label="Loading scoreboard">
        <div className="skeleton" style={{ width: '55%', height: 22, marginBottom: 12, opacity: 0.25 }} />
        <div className="skeleton" style={{ width: '38%', height: 42, marginBottom: 10, opacity: 0.25 }} />
        <div className="skeleton" style={{ width: '70%', height: 14, opacity: 0.2 }} />
      </section>
    );
  }

  const inn1 = scorecard.innings?.[1];
  const activeInn = scorecard.innings?.[scorecard.currentInnings];
  const recentBalls = scorecard.recentBalls || [];
  const lastBall = activeInn?.lastBall;

  const statusLabel =
    scorecard.status === 'completed'
      ? 'Final'
      : scorecard.status === 'innings_break'
        ? 'Innings Break'
        : 'Live';

  const statusClass =
    scorecard.status === 'completed'
      ? 'done'
      : scorecard.status === 'innings_break'
        ? 'break'
        : '';

  return (
    <section className="scoreboard" aria-label="Live Match Scoreboard">
      <div className="sb-top">
        <div className="sb-title-wrap">
          <h1>{scorecard.title}</h1>
          <div className="sb-meta">
            {scorecard.venue} · {scorecard.maxOvers}-Over T20 · Round #{scorecard.round}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {lastBall && (lastBall.label === '6' || lastBall.label === '4' || lastBall.label === 'W') && (
            <span className="sb-flash-event" aria-live="polite">
              {lastBall.label === 'W'
                ? 'WICKET!'
                : lastBall.label === '6'
                  ? 'MASSIVE SIX!'
                  : 'BOUNDARY 4'}
            </span>
          )}
          <span className={`sb-status-badge ${statusClass}`}>{statusLabel}</span>
        </div>
      </div>

      <div className="sb-main">
        <div>
          <div className="sb-team-row">
            <span className="sb-team-code">{scorecard.battingTeam}</span>
            <span
              className={`sb-score tabular ${flash ? 'flash' : ''}`}
              aria-live="polite"
              aria-atomic="true"
            >
              {scorecard.runs}/{scorecard.wickets}
            </span>
            <span className="sb-overs tabular">
              ({scorecard.overs} / {scorecard.maxOvers} ov)
            </span>
          </div>

          <div className="sb-stats-strip tabular">
            <span>
              CRR <strong>{scorecard.runRate}</strong>
            </span>
            {scorecard.target && (
              <>
                <span>
                  Target <strong>{scorecard.target}</strong>
                </span>
                <span>
                  RRR <strong>{scorecard.requiredRunRate}</strong>
                </span>
              </>
            )}
            <span>
              Seq <strong>#{scorecard.lastSeq}</strong>
            </span>
          </div>
        </div>

        <div className="this-over-wrap">
          <div className="this-over-label">This Over</div>
          <div className="this-over-balls" aria-label="Deliveries in current over">
            {recentBalls.length === 0 ? (
              <span style={{ fontSize: '0.8rem', color: 'var(--text-on-dark-muted)' }}>
                Waiting for first ball...
              </span>
            ) : (
              recentBalls.map((b) => (
                <span
                  key={b.seq}
                  className={`ball-chip pop ${ballChipClass(b)}`}
                  title={`Seq #${b.seq}: ${b.label}`}
                >
                  {b.label}
                </span>
              ))
            )}
          </div>
        </div>
      </div>

      {scorecard.currentInnings === 2 && scorecard.status === 'live' && scorecard.target && (
        <div className="sb-chase-banner" role="status">
          {scorecard.battingTeam} need {scorecard.runsNeeded} run
          {scorecard.runsNeeded === 1 ? '' : 's'} from {scorecard.ballsRemaining} ball
          {scorecard.ballsRemaining === 1 ? '' : 's'}
        </div>
      )}

      {scorecard.status === 'innings_break' && scorecard.target && (
        <div className="sb-chase-banner" role="status">
          Innings Break · {scorecard.teamB.name} need {scorecard.target} runs in {scorecard.maxOvers}{' '}
          overs to win
        </div>
      )}

      {scorecard.resultText && (
        <div className="sb-result-banner" role="status">
          {scorecard.resultText} — Next match round starts automatically!
        </div>
      )}

      <div className="sb-prev-inn">
        <span>{scorecard.tossText}</span>
        {scorecard.currentInnings === 2 && inn1 && (
          <span className="tabular">
            {inn1.battingTeam} 1st Inn: <strong style={{ color: '#fff' }}>{inn1.runs}/{inn1.wickets}</strong> ({inn1.overs} ov)
          </span>
        )}
      </div>
    </section>
  );
}
