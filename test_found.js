const testSubmit = async () => {
    const fs = require('fs');
    const path = require('path');
    
    fs.writeFileSync('dummy.jpg', 'fake image data');
    
    const FormData = require('form-data');
    const form = new FormData();
    form.append('approximateAge', '25');
    form.append('gender', 'Male');
    form.append('locationFound', 'Delhi');
    form.append('date', '2023-10-10');
    form.append('description', 'Test desc');
    form.append('contactDetails', '1234567890');
    form.append('photo', fs.createReadStream('dummy.jpg'));

    try {
        const fetch = (await import('node-fetch')).default || global.fetch;
        if (!fetch && typeof global.fetch !== 'undefined') {
            // Node 18+ has native fetch, but form-data might not be compatible. Let's just use http.
        }
    } catch(e) {}
    
    // Using http core module to avoid dependencies
    const http = require('http');
    const options = {
        hostname: 'localhost',
        port: 5000,
        path: '/api/found',
        method: 'POST',
        headers: form.getHeaders()
    };
    
    const req = http.request(options, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => console.log('Response:', res.statusCode, data));
    });
    
    req.on('error', (e) => console.error('Error:', e.message));
    form.pipe(req);
};

testSubmit();
