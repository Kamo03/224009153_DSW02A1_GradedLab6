//imported built-in Node.js modules
var http = require('http');
var fs = require('fs');
var querystring = require('querystring');
//creates the server
var server = http.createServer(function(req, res) {
//checks the request
    if (req.url == '/' && req.method == 'GET') {
        fs.readFile('protectaccess.html', 'utf8', function(err, data) {
            if (err) {
                res.writeHead(404, {'Content-Type': 'text/html'});
                res.end('<h1>Error: protectaccess.html not found</h1>');
            } else {
                //sends the html form to the browser
                res.writeHead(200, {'Content-Type': 'text/html'});
                res.end(data);
            }
        });
    }
    else if (req.url == '/protectaccess' && req.method == 'POST') {
        //stores the form data
        var body = '';
        req.on('end', function() {
            //converts the form data from a string to an object
            var formData = querystring.parse(body);
            //gets the input values from the form
            var name = formData.name || '';
            var password = formData.pw || '';
            var idNumber = formData.IDnumber || '';
            var nameValid = true;
            var nameError = '';
            //checks if the name input is empty
            if (/^\s*$/.test(name)) {
                nameValid = false;
                nameError = 'Name cannot be empty';
            }
            //checks if the name input contains numbers only
            else if (/^[0-9]+$/.test(name)) {
                nameValid = false;
                nameError = 'Name cannot contain numbers only';
            }
            //checks and validates the password
            var passwordValid = true;
            var passwordError = '';
            //checks the length of the password
            if (!/^.{10,}$/.test(password)) {
                passwordValid = false;
                passwordError = 'Password must be at least 10 characters long';
            }
            //checks for dots in id number
            var idValid = true;
            var idError = '';
            if (/\./.test(idNumber)) {
                idValid = false;
                idError = 'ID number must not contain dots';
            }
            //checks if the id contains only digits and dashes
            else if (!/^[0-9-]+$/.test(idNumber)) {
                idValid = false;
                idError = 'ID number must contain only digits and optional dashes';
            }
            var allValid = nameValid && passwordValid && idValid;
            //the heading text
            var heading = '';
            var headingColor = '';
            if (allValid) {
                heading = 'Successful';
                headingColor = 'green';
            } else {
                heading = 'Access Denied Invalid Data';
                headingColor = 'red';
            }
            //masks each password character with an asterik
            var maskedPassword = '';
            for (var i = 0; i < password.length; i++) {
                maskedPassword = maskedPassword + '*';
            }
            //removes dashes and dots from ID number
            var cleanedID = idNumber.replace(/[\-.]/g, '');
            var fileContent = heading + '\n';
            fileContent = fileContent + name + ', ' + maskedPassword + ', ' + cleanedID + '\n';
            //writes any error to the text file
            fs.writeFile('accessresults.txt', fileContent, function(err) {
                if (err) {
                    console.log('Error writing to file: ' + err);
                }
            });
            //reads the text file
            fs.readFile('accessresults.txt', 'utf8', function(err, fileData) {
                //changes the css attributes of the html elements
                var html = '<!DOCTYPE html>';
                html = html + 'body { font-family: Arial; margin: 50px; }';
                html = html + '.green { color: green; }';
                html = html + '.red { color: red; }';
                html = html + '.details { margin-top: 20px; font-size: 18px; }';
                html = html + '.back { margin-top: 30px; }';
                html = html + '.back a { text-decoration: none; color: blue; }';
                html = html + '.file-content { margin-top: 20px; padding: 10px; background: #f0f0f0; }';
                html = html + '<h1 class="' + headingColor + '">' + heading + '</h1>';
                //paragraph with submitted details separated by commas
                html = html + '<p class="details">' + name + ', ' + maskedPassword + ', ' + cleanedID + '</p>';
                if (!err) {
                    html = html + '<div class="file-content">';
                    html = html + '<h3>Content from accessresults.txt:</h3>';
                    html = html + '<pre>' + fileData + '</pre>';
                    html = html + '</div>';
                }
                if (!allValid) {
                    html = html + '<div style="margin-top: 20px; color: red;">';
                    html = html + '<h3>Validation Errors:</h3>';
                    html = html + '<ul>';
                    if (!nameValid) {
                        html = html + '<li>Name: ' + nameError + '</li>';
                    }
                    if (!passwordValid) {
                        html = html + '<li>Password: ' + passwordError + '</li>';
                    }
                    if (!idValid) {
                        html = html + '<li>ID Number: ' + idError + '</li>';
                    }
                    html = html + '</ul>';
                    html = html + '</div>';
                }
                //returns the screen to the form page
                html = html + '<div class="back">';
                html = html + '<a href="/">Back to Form</a>';
                html = html + '</div>';
                html = html + '</body>';
                html = html + '</html>';
                res.writeHead(200, {'Content-Type': 'text/html'});
                res.end(html);
            });
        });
    }
    else {
        res.writeHead(404, {'Content-Type': 'text/html'});
        res.end('<h1>404 - Page Not Found</h1>');
    }
});
//starts the server on port 3000
server.listen(3000, function() {
    console.log('Server is running at http://localhost:3000');
    console.log('Open your browser and go to http://localhost:3000');
});
