exports.handler = async (event) => {
    // استقبال البيانات من الواجهة
    const { payments, discountRate } = JSON.parse(event.body);
    
    // تحويل التواريخ التي تصل كـ نصوص إلى كائنات Date
    const formattedPayments = payments.map(p => ({
        date: new Date(p.date),
        amount: parseFloat(p.amount)
    }));

    // المعادلة: calculateXNPV
    const rate = parseFloat(discountRate) / 100;
    let xnpv = 0;
    formattedPayments.forEach(p => {
        const t = (p.date - formattedPayments[0].date) / (365 * 24 * 60 * 60 * 1000);
        xnpv += p.amount / Math.pow(1 + rate, t);
    });

    // المعادلة: calculateXIRR
    let xirr = 0.1;
    for (let i = 0; i < 100; i++) {
        let npv = 0, dnpv = 0;
        formattedPayments.forEach(p => {
            const t = (p.date - formattedPayments[0].date) / (365 * 24 * 60 * 60 * 1000);
            npv += p.amount / Math.pow(1 + xirr, t);
            dnpv -= t * p.amount / Math.pow(1 + xirr, t + 1);
        });
        let nextXirr = xirr - npv / dnpv;
        if (Math.abs(nextXirr - xirr) < 0.00001) {
            xirr = nextXirr;
            break;
        }
        xirr = nextXirr;
    }

    return {
        statusCode: 200,
        body: JSON.stringify({ 
            xnpv: Math.round(xnpv), 
            irr: (xirr * 100).toFixed(2) 
        })
    };
};