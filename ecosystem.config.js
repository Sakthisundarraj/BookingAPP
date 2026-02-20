module.exports = {
  apps: [
    {
      name: 'baannimbus-backend',
      script: './backend/index.js',
      cwd: '/home/sphereb-nimbus/htdocs/nimbus.sphereb.cloud/Baan-Nimbus',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        PORT: 5000
      },
      error_file: './logs/backend-error.log',
      out_file: './logs/backend-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      autorestart: true,
      max_memory_restart: '1G'
    }
    // Note: Frontend and Admin are served via Nginx, not PM2
    // If you need to serve them via PM2, uncomment below:
    /*
    {
      name: 'baannimbus-frontend',
      script: 'serve',
      args: '-s frontend/dist -l 3000',
      cwd: '/home/sphereb-bn/htdocs/nimbus.sphereb.cloud/Baan-Nimbus',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production'
      },
      error_file: './logs/frontend-error.log',
      out_file: './logs/frontend-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      autorestart: true
    },
    {
      name: 'baannimbus-admin',
      script: 'serve',
      args: '-s admin/dist -l 5174',
      cwd: '/home/sphereb-bn/htdocs/nimbus.sphereb.cloud/Baan-Nimbus',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production'
      },
      error_file: './logs/admin-error.log',
      out_file: './logs/admin-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      autorestart: true
    }
    */
  ]
};
