module.exports = {
  apps: [
    {
      name: "index",
      script: "./index.js",
      instances: "max",
      exec_mode: "cluster",
      sticky: true,
      env: {
        NODE_ENV: "production",
        SESSION_SECRET: "ema_api",
      },
      watch: false,
      time: true,
      log_date_format: "YYYY-MM-DD HH:mm:ss",
    },
  ],
};
