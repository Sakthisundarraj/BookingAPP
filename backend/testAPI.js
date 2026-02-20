// Test script to check API response
import axios from 'axios';

const testAPI = async () => {
    try {
        console.log('Testing API at http://localhost:5000/api/rooms');
        const response = await axios.get('http://localhost:5000/api/rooms');
        console.log('\n✅ API Response:');
        console.log('Total rooms:', response.data.length);
        console.log('\nFirst room:');
        console.log(JSON.stringify(response.data[0], null, 2));

        if (response.data.length === 0) {
            console.log('\n❌ No rooms found in database!');
        } else {
            console.log('\n✅ Rooms are being returned from API');
            response.data.forEach((room, index) => {
                console.log(`${index + 1}. ${room.title} - ${room.price} - Status: ${room.status}`);
            });
        }
    } catch (error) {
        console.error('\n❌ Error:', error.message);
        if (error.response) {
            console.error('Response status:', error.response.status);
            console.error('Response data:', error.response.data);
        }
    }
};

testAPI();
