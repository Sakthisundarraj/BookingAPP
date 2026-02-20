// Quick test script to verify admin login API
// Run: node test-admin-login-api.js

import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const apiUrl = process.env.VITE_API_URL || 'https://nimbus.sphereb.cloud';

async function testLogin() {
  try {
    console.log('Testing admin login API...');
    console.log('API URL:', `${apiUrl}/api/admincheck/login`);
    console.log('Credentials:', {
      username: 'baannimbus_admin',
      password: 'BaanNimbus@2024#Secure'
    });
    console.log('');

    const res = await axios.post(
      `${apiUrl}/api/admincheck/login`,
      {
        username: 'baannimbus_admin',
        password: 'BaanNimbus@2024#Secure'
      }
    );

    console.log('✅ Response Status:', res.status);
    console.log('✅ Response Headers:', res.headers);
    console.log('✅ Response Data:', JSON.stringify(res.data, null, 2));
    console.log('');

    if (res.data.token) {
      console.log('✅ Token found:', res.data.token.substring(0, 20) + '...');
    } else {
      console.log('❌ Token missing!');
    }

    if (res.data.admin) {
      console.log('✅ Admin data found:', res.data.admin);
    } else {
      console.log('❌ Admin data missing!');
    }

    if (res.data.token && res.data.admin) {
      console.log('');
      console.log('✅✅✅ LOGIN API IS WORKING CORRECTLY ✅✅✅');
    } else {
      console.log('');
      console.log('❌❌❌ LOGIN API HAS ISSUES ❌❌❌');
      console.log('Response structure:', Object.keys(res.data));
    }

  } catch (err) {
    console.error('❌ Error:', err.message);
    if (err.response) {
      console.error('Response status:', err.response.status);
      console.error('Response data:', err.response.data);
    }
  }
}

testLogin();
