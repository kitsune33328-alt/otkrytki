# Aggregate site counters

A separate Yandex Cloud Functions endpoint writes only Moscow-day totals for page opens and approximated site entrances. No visitor identifiers, cookies, per-event rows, user agents, referrers, or page URLs are retained by the application. Function request logging is disabled. The cloud network infrastructure may process technical metadata.

The public function accepts POST from the site origin with a one-character body ("1" entrance or "0" other page open); the origin check guards ordinary browser requests, not malicious spoofing. The database is private; read totals from its authorized YDB console using:

```sql
SELECT day, entrances, page_opens FROM daily_counts ORDER BY day DESC LIMIT 30;
```

The client is bundled in the consent script so every active page can report a visible page open without requiring optional Metrica. It respects Do Not Track and Global Privacy Control and excludes reloads and back/forward navigations from approximate entrances. This is not a unique-visitor or session count. Metrica opt-in remains independent.

Deploy this serverless function with a dedicated service account restricted to the aggregate database, environment variables YDB_ENDPOINT and YDB_DATABASE, no request logging, and no provisioned instances. The database is separate from payments. Check monthly free-tier consumption and investigate abnormal traffic.
