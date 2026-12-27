CREATE TABLE IF NOT EXISTS daily_counts (
  day Utf8 NOT NULL,
  page_opens Uint64 NOT NULL,
  entrances Uint64 NOT NULL,
  PRIMARY KEY(day)
);

CREATE TABLE IF NOT EXISTS daily_sources (
  day Utf8 NOT NULL,
  source Utf8 NOT NULL,
  entrances Uint64 NOT NULL,
  PRIMARY KEY(day, source)
);
