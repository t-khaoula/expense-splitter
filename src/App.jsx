import { useState } from "react";
import "./App.css";

// ------------ Function to determine backend domain dynamically ------------
// Helper function to automatically link frontend with the correct backend
function getBackendDomain() {
  const domain = window.location.hostname || window.currentURL;
  const protocolPrefix = "https://";
  const firstDotIndex = domain.indexOf(".");
  const subdomain = domain.substring(0, firstDotIndex);
  const restOfDomain = domain.substring(firstDotIndex);
  return protocolPrefix + subdomain + "-backend" + restOfDomain;
}
// ---------------------------------------------------------------------------

function App() {
  // List of all participants (array of names)
  const [people, setPeople] = useState([]);
  // Input field for new participant’s name
  const [personName, setPersonName] = useState("");
  //  List of expense records: each expense is an object
  const [expenses, setExpenses] = useState([]);
  // Currently selected payer name
  const [payer, setPayer] = useState("");
  // Current entered amount for a new expense
  const [amount, setAmount] = useState("");
  // Final calculated result object from backend
  const [result, setResult] = useState(null);

  const backendDomain = getBackendDomain();
  console.log("backendDomain:", backendDomain);

  // Add a new person to the list
  const addPerson = () => {
    if (!personName.trim()) {
      alert("Please enter a name");
      return;
    }
    // Check if person already exists in list
    if (people.includes(personName)) {
      alert("Person already added");
      return;
    }
    // Add person name to the people list and clear the input
    setPeople([...people, personName]);
    setPersonName("");
  };

  // Add a new expense entry
  const addExpense = () => {
    if (!payer || !amount) {
      alert("Please select payer and amount");
      return;
    }

    const numAmount = Number(amount);

    if (numAmount < 0 || isNaN(numAmount)) {
      alert("Negative amount or invalid value not allowed");
      return;
    }

    // Add an object like { payer: "Alice", amount: 300 } to expenses array
    setExpenses([...expenses, { payer: payer, amount: amount }]);
    // Reset amount field
    setAmount("");
  };

  // Send data to backend and calculate balances
  const calculate = async () => {
    try {
      const response = await fetch(`${backendDomain}/calculate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Send list of people and expense records
        body: JSON.stringify({ people: people, expenses: expenses }),
      });

      if (!response.ok) {
        throw new Error("Failed to fetch");
      }

      // Store backend result
      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error("Error calculating:", error);
      alert("Failed to connect to backend");
    }
  };

  return (
    <div className="container">
      <h1>💸 Expense Splitter</h1>

      {/* Add Participants Section */}
      <div className="section">
        <h3>Add Participants</h3>
        {/* Input for entering name */}
        <input
          type="text"
          // personName goes here
          value={personName}
          // update on typing
          onChange={(e) => setPersonName(e.target.value)}
          placeholder="Enter name"
        />

        {/* Button to add participant */}
        <button onClick={addPerson}>Add</button>

        {/* Show added people */}
        <ul>
          {people.map((p, i) => (
            <li key={i}>{p}</li>
          ))}
        </ul>
      </div>

      {/* Add Expenses Section */}
      {people.length > 0 && (
        <div className="section">
          <h3>Add Expense</h3>
          {/* Dropdown to select payer */}
          <select value={payer} onChange={(e) => setPayer(e.target.value)}>
            <option value="">Select payer</option>
            {people.map((p, i) => (
              // use participant name as value
              <option key={i} value={p}>
                {/* display the same participant name  */}
                {p}
              </option>
            ))}
          </select>
          {/* Input for amount */}
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Enter amount"
            min="0"
          />
          {/* Add expense button */}
          <button onClick={addExpense}>Add Expense</button>

          {/* Show added expenses */}
          <ul>
            {expenses.map((exp, i) => (
              <li key={i}>
                {/* Access properties of each expense object ("payer" and "amount") */}
                {exp.payer} paid ₹{exp.amount}
              </li>
            ))}
          </ul>

          {/* Show calculate button only if expenses exist */}
          {expenses.length > 0 && (
            <button onClick={calculate}>Calculate</button>
          )}
        </div>
      )}

      {/* Results Section */}
      {result && (
        <div className="section">
          <h3>Results</h3>
          {/* Display total (result.total) and per person share (result.share) */}
          <p>Total Expense: ₹{result.total}</p>
          <p>Each person should pay: ₹{result.share.toFixed(2)}</p>

          {/* Show who owes or gets back */}
          <ul>
            {result.balances.map((b, i) => (
              <li key={i}>
                {b.name} {b.balance > 0 ? "gets back" : "owes"} ₹
                {Math.abs(b.balance).toFixed(2)}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default App;
