document.addEventListener("DOMContentLoaded", () => {

  const dropdowns = document.querySelectorAll(".dropdown select");
  const btn = document.querySelector("form button");
  const fromCurr = document.querySelector(".from select");
  const toCurr = document.querySelector(".to select");
  const msg = document.querySelector(".msg");
  const amountInput = document.querySelector(".amount input");


  for (let select of dropdowns) {
    for (let currCode in countryList) {
      let option = document.createElement("option");
      option.value = currCode;
      option.innerText = currCode;

      if (select.name === "from" && currCode === "USD") {
        option.selected = true;
      }
      if (select.name === "to" && currCode === "INR") {
        option.selected = true;
      }

      select.append(option);
    }

    select.addEventListener("change", (e) => {
      updateFlag(e.target);
      updateExchangeRate();
    });
  }


  const updateFlag = (element) => {
    const currCode = element.value;
    const countryCode = countryList[currCode];
    const img = element.parentElement.querySelector("img");
    img.src = `https://flagsapi.com/${countryCode}/flat/64.png`;
  };

 
  const updateExchangeRate = async () => {
    try {
      let amount = parseFloat(amountInput.value);
      if (isNaN(amount) || amount < 1) {
        amount = 1;
        amountInput.value = "1";
      }

      msg.innerText = "Fetching exchange rate...";

      const from = fromCurr.value;
      const to = toCurr.value;

      let rate;

      /* ---------- API 1 (Primary) ---------- */
      try {
        const URL1 = `https://api.exchangerate-api.com/v4/latest/${from}`;
        const res1 = await fetch(URL1);
        if (!res1.ok) throw new Error("Primary API failed");

        const data1 = await res1.json();
        rate = data1.rates[to];
      } catch {
        /* ---------- API 2 (Fallback) ---------- */
        const URL2 = `https://open.er-api.com/v6/latest/${from}`;
        const res2 = await fetch(URL2);
        if (!res2.ok) throw new Error("Fallback API failed");

        const data2 = await res2.json();
        rate = data2.rates[to];
      }

      if (!rate) throw new Error("Invalid currency");

      const finalAmount = (amount * rate).toFixed(2);
      msg.innerText = `${amount} ${from} = ${finalAmount} ${to}`;

    } catch (error) {
      msg.innerText = "Unable to fetch exchange rate ❌";
      console.error("Exchange Error:", error.message);
    }
  };


  btn.addEventListener("click", (e) => {
    e.preventDefault();
    updateExchangeRate();
  });


  updateExchangeRate();
});
