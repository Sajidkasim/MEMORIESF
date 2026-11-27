export default {
  name: "memories-sf",
  main: "./worker/index.js",
  compatibility_date: "2026-11-27",
  compatibility_flags: ["nodejs_compat"],
  observability: {
    enabled: true,
    logs: { enabled: true, head_sampling_rate: 1 },
    traces: { enabled: true, head_sampling_rate: 0.1 }
  },
  assets: {
    directory: "./public",
    binding: "ASSETS",
    run_worker_first: ["/api/*"]
  },
  d1_databases: [
    {
      binding: "DB",
      database_name: "memories-sf-db",
      database_id: "b753a80a-829b-47b0-b48e-550c1f2b189a"
    }
  ],
  r2_buckets: [
    {
      binding: "PHOTOS",
      bucket_name: "memories-sf-photos"
    }
  ]
};
