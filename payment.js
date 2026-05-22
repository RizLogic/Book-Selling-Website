document.getElementById('paymentForm').addEventListener('submit', function(e) {
    // Prevent default form submission behavior to allow custom validation and API request
    e.preventDefault();

    // Get form field values and trim any unnecessary whitespace
    const cardNumber = document.getElementById('cardNumber').value.trim();
    const expMonth = document.getElementById('expMonth').value;
    const expYear = document.getElementById('expYear').value;
    const cvvCode = document.getElementById('cvvCode').value.trim();
    const errorMessageDiv = document.getElementById('errorMessage');

    // Reset error message block on new submission attempt
    errorMessageDiv.textContent = "";

    // 1. Validate Card Number: Must be exactly 16 digits and start with 51-55 (MasterCard range)
    const cardRegex = /^5[1-5]\d{14}$/;
    if (!cardRegex.test(cardNumber)) {
        errorMessageDiv.textContent = "Invalid card number. Must be a 16-digit MasterCard starting with 51-55.";
        return;
    }

    // 2. Validate Expiration Date: Check that the selected date is not in the past
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth() + 1; // getMonth() is zero-based

    const selectedYear = parseInt(expYear, 10);
    const selectedMonth = parseInt(expMonth, 10);

    if (selectedYear < currentYear || (selectedYear === currentYear && selectedMonth < currentMonth)) {
        errorMessageDiv.textContent = "The expiration date cannot be in the past.";
        return;
    }

    // 3. Validate Security Code: Must be exactly 3 or 4 digits
    const cvvRegex = /^\d{3,4}$/;
    if (!cvvRegex.test(cvvCode)) {
        errorMessageDiv.textContent = "Invalid security code. Must be 3 or 4 numeric digits.";
        return;
    }

    // Prepare raw JSON payload formatting fields precisely as required by the API
    const payload = {
        master_card: parseInt(cardNumber, 10),
        exp_year: selectedYear,
        exp_month: selectedMonth,
        cvv_code: cvvCode
    };

    // Send the raw JSON payload to the university endpoint using an asynchronous API call
    fetch('https://mudfoot.doc.stu.mmu.ac.uk/node/api/creditcard', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
    })
    .then(response => {
        // Handle server-side errors by verifying HTTP response status code
        if (!response.ok) {
            throw new Error('Server validation failed. Please check your data fields.');
        }
        return response.json();
    })
    .then(data => {
        // Mask credit card details leaving only the final four visible digits
        const lastFour = cardNumber.slice(-4);
        const maskedString = `**** **** **** ${lastFour}`;
        
        // Save the masked card format inside sessionStorage to carry across to the success view
        sessionStorage.setItem('maskedCardNumber', maskedString);

        // Redirect user to success.html upon receiving a valid server confirmation response
        window.location.href = 'success.html';
    })
    .catch(error => {
        // Output explicit feedback onto screen wrapper if endpoint catches issues
        errorMessageDiv.textContent = error.message;
    });
});