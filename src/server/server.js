// Import all required modules
import express from "express";
import cors from "cors";

// Initialize Express app
const app = express();

// Middlewares
// Parse JSON request bodies
app.use(express.json());
// Enable cross-origin requests
app.use(cors());

// Route: POST /calculate
app.post("/calculate", (req, res) => {
  // Extract people and expenses from request body
  const { people, expenses } = req.body;

  // Validate the input
  if (!people || !expenses) {
    // Send error if data is missing
    return res.status(400).json({ error: "Missing people or expenses data." });
  }

  // Step 1: Calculate total expense
  let total = 0;
  for (let i = 0; i < expenses.length; i++) {
    // Add each expense amount to total
    total += expenses[i].amount;
  }

  // Step 2: Calculate equal share per person
  let share = 0;
  if (people.length > 0) {
    share = total / people.length;
  }

  // Step 3: Compute balances for each person
  const balances = []; // Array to store results

  // Loop through each person
  for (let i = 0; i < people.length; i++) {
    const person = people[i];
    let paid = 0;

    // Calculate total paid by this person
    for (let j = 0; j < expenses.length; j++) {
      const expense = expenses[j];

      // If this person is the payer, add to their paid amount
      if (expense.payer === person) {
        paid += expense.amount;
      }
    }

    // Compute balance (positive = gets back, negative = owes)
    const balance = paid - share;

    // Store person's result
    balances.push({ name: person, paid, balance });
  }

  // Send the final result as JSON
  res.json({
    total,
    share,
    balances,
  });
});

const PORT = 8080;
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
});
