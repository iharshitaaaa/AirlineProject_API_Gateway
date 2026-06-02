const express = require('express');
const morgan = require('morgan');
const { createProxyMiddleware } = require('http-proxy-middleware');
const rateLimit = require('express-rate-limit');
const axios = require('axios');

const app = express();

const PORT= 3005;

const limiter = rateLimit({
    windowMs: 15 * 60 * 10, // minutes for window
    max: 5, // limit each IP to 5 requests per windowMs
});

app.use(morgan('combined'));// morgan package will be used as middleware for all the http requests to get details logs
app.use(limiter);
app.use('/bookingservice', async (req, res, next) => {
    console.log('url =', req.url);
    try {
        const response = await axios.get('http://localhost:3001/api/v1/isAuthenticated', { // fetch the result of isauthenticated
            headers : {
                'x-access-token': req.headers['x-access-token']
            }
        });
        console.log(response.data);
        if(response.data.success) { // if user is authenticated 
            next(); // then forward the request to next middleware the below one.
        }
        else {
            return res.status(401).json({
                message: 'Unauthorized'
            });
        }
    } catch (error) {
        return res.status(401).json({
            message: 'Unauthorised'
        });
    }
})

app.use('/bookingservice', createProxyMiddleware({ // when the request is made to /bookingservice, it will be forwarded to http://localhost:3003
  target: 'http://localhost:3003', 
  changeOrigin: true,
  pathRewrite: (path) => { // express remove the prefix so we have to rewrite the path to add the prefix again
      const newPath = '/bookingservice' + path;
      console.log('Rewritten path:', newPath);
      return newPath;
    }
}));

app.get('/home', (req,res) => {
    return res.json({message:'OK'});
})
app.listen(PORT, () =>{
    console.log(`Server started at PORT ${PORT}`);
})
