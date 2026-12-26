// Idempotent 200+ problem catalog (50 DSA, 50 SQL, 50 Aptitude, 50 System Design)

const dsaTopics = [
  ["Two Sum", "Hash Tables", "Easy", "Find two indices in an array that sum to target."],
  ["Best Time to Buy and Sell Stock", "Arrays", "Easy", "Maximize profit from a single buy-sell transaction."],
  ["Valid Parentheses", "Stacks", "Easy", "Check if brackets in a string are properly closed."],
  ["Maximum Subarray", "Dynamic Programming", "Medium", "Find the contiguous subarray with the largest sum (Kadane's)."],
  ["Product of Array Except Self", "Arrays", "Medium", "Return array where each element is product of all others without division."],
  ["Longest Substring Without Repeating Characters", "Sliding Window", "Medium", "Find length of longest substring with all unique characters."],
  ["Merge Intervals", "Sorting", "Medium", "Merge all overlapping intervals in a collection."],
  ["Search in Rotated Sorted Array", "Binary Search", "Medium", "Search a target in O(log n) in a rotated sorted array."],
  ["3Sum", "Two Pointers", "Medium", "Find all unique triplets in the array which gives the sum of zero."],
  ["Container With Most Water", "Two Pointers", "Medium", "Find two lines that together with the x-axis form a container with most water."],
  ["Group Anagrams", "Hash Tables", "Medium", "Group strings that are anagrams of each other."],
  ["Top K Frequent Elements", "Heaps", "Medium", "Return the k most frequent elements in an array."],
  ["Valid Anagram", "Strings", "Easy", "Determine if two strings are anagrams of each other."],
  ["Binary Search", "Binary Search", "Easy", "Find target index in a sorted array in O(log n)."],
  ["Reverse Linked List", "Linked Lists", "Easy", "Reverse a singly linked list iteratively or recursively."],
  ["Linked List Cycle", "Linked Lists", "Easy", "Detect if a linked list has a cycle using Floyd's tortoise and hare."],
  ["Merge Two Sorted Lists", "Linked Lists", "Easy", "Merge two sorted linked lists into one sorted list."],
  ["Remove Nth Node From End of List", "Linked Lists", "Medium", "Remove the nth node from the end in one pass."],
  ["Invert Binary Tree", "Trees", "Easy", "Mirror a binary tree."],
  ["Maximum Depth of Binary Tree", "Trees", "Easy", "Find the maximum depth of a binary tree."],
  ["Level Order Traversal", "BFS", "Medium", "Return level-by-level node values of a binary tree."],
  ["Validate Binary Search Tree", "Trees", "Medium", "Check if a binary tree is a valid BST."],
  ["Lowest Common Ancestor of BST", "Trees", "Medium", "Find the LCA of two nodes in a BST."],
  ["Number of Islands", "Graphs", "Medium", "Count connected components of '1's in a 2D grid."],
  ["Rotting Oranges", "BFS", "Medium", "Find minimum minutes until no fresh orange remains using multi-source BFS."],
  ["Course Schedule", "Graphs", "Medium", "Detect cycle in directed graph using topological sort."],
  ["Climbing Stairs", "Dynamic Programming", "Easy", "Count distinct ways to climb n stairs taking 1 or 2 steps."],
  ["House Robber", "Dynamic Programming", "Medium", "Maximize sum of non-adjacent elements."],
  ["Coin Change", "Dynamic Programming", "Medium", "Find fewest coins needed to make up an amount."],
  ["Longest Increasing Subsequence", "Dynamic Programming", "Medium", "Find length of longest strictly increasing subsequence."],
  ["Unique Paths", "Dynamic Programming", "Medium", "Count paths from top-left to bottom-right in an m x n grid."],
  ["Word Search", "Backtracking", "Medium", "Check if a word exists in a 2D character board."],
  ["Subsets", "Backtracking", "Medium", "Return all possible subsets (the power set) of distinct integers."],
  ["Permutations", "Backtracking", "Medium", "Return all possible permutations of distinct integers."],
  ["Combination Sum", "Backtracking", "Medium", "Find all unique combinations that sum to target."],
  ["Implement Trie (Prefix Tree)", "Tries", "Medium", "Implement insert, search, and startsWith operations."],
  ["Kth Largest Element in an Array", "Heaps", "Medium", "Find kth largest element using a min-heap or quickselect."],
  ["Find Median from Data Stream", "Heaps", "Hard", "Maintain two heaps to return running median in O(log n)."],
  ["LRU Cache", "Hash Tables", "Medium", "Design O(1) get and put Least Recently Used cache."],
  ["Min Stack", "Stacks", "Medium", "Design a stack supporting O(1) getMin."],
  ["Daily Temperatures", "Stacks", "Medium", "Use monotonic stack to find days until warmer temperature."],
  ["Trapping Rain Water", "Two Pointers", "Hard", "Compute how much water can be trapped after raining."],
  ["Sliding Window Maximum", "Sliding Window", "Hard", "Return max in each window of size k using a deque."],
  ["Minimum Window Substring", "Sliding Window", "Hard", "Find minimum window in s containing all characters of t."],
  ["Word Break", "Dynamic Programming", "Medium", "Determine if string can be segmented into dictionary words."],
  ["Edit Distance", "Dynamic Programming", "Hard", "Minimum operations to convert word1 to word2."],
  ["Single Number", "Bit Manipulation", "Easy", "Find the element appearing once when all others appear twice using XOR."],
  ["Counting Bits", "Bit Manipulation", "Easy", "Count 1-bits for every number from 0 to n."],
  ["Subarray Sum Equals K", "Prefix Sum", "Medium", "Count subarrays whose sum equals k using prefix sum + HashMap."],
  ["Longest Consecutive Sequence", "Hash Tables", "Medium", "Find length of longest consecutive elements sequence in O(n)."],
];

const sqlTopics = [
  ["Second Highest Salary", "Subqueries", "Easy"],
  ["Department Top Three Salaries", "Window Functions", "Hard"],
  ["Customers Who Never Order", "Basic Joins", "Easy"],
  ["Employees Earning More Than Managers", "Self Join", "Easy"],
  ["Duplicate Emails", "GROUP BY", "Easy"],
  ["Combine Two Tables", "Basic Joins", "Easy"],
  ["Rank Scores", "Window Functions", "Medium"],
  ["Consecutive Numbers", "Window Functions", "Medium"],
  ["Department Highest Salary", "Aggregate Functions", "Medium"],
  ["Rising Temperature", "Date Functions", "Easy"],
  ["Big Countries", "Select", "Easy"],
  ["Recyclable and Low Fat Products", "Select", "Easy"],
  ["Find Customer Referee", "Select", "Easy"],
  ["Article Views I", "Select", "Easy"],
  ["Invalid Tweets", "String Functions", "Easy"],
  ["Replace Employee ID With Unique Identifier", "Basic Joins", "Easy"],
  ["Product Sales Analysis I", "Basic Joins", "Easy"],
  ["Customer Who Visited but Did Not Make Transactions", "Basic Joins", "Easy"],
  ["Average Time of Process per Machine", "Aggregate Functions", "Easy"],
  ["Employee Bonus", "Basic Joins", "Easy"],
  ["Students and Examinations", "Basic Joins", "Easy"],
  ["Managers with at Least 5 Direct Reports", "GROUP BY", "Medium"],
  ["Confirmation Rate", "Aggregate Functions", "Medium"],
  ["Not Boring Movies", "Select", "Easy"],
  ["Average Selling Price", "Aggregate Functions", "Easy"],
  ["Project Employees I", "Aggregate Functions", "Easy"],
  ["Percentage of Users Attended a Contest", "Aggregate Functions", "Easy"],
  ["Queries Quality and Percentage", "Aggregate Functions", "Easy"],
  ["Monthly Transactions I", "Date Functions", "Medium"],
  ["Immediate Food Delivery II", "Subqueries", "Medium"],
  ["Game Play Analysis IV", "Subqueries", "Medium"],
  ["Number of Unique Subjects Taught by Each Teacher", "GROUP BY", "Easy"],
  ["User Activity for the Past 30 Days I", "Date Functions", "Easy"],
  ["Product Sales Analysis III", "Subqueries", "Medium"],
  ["Classes More Than 5 Students", "GROUP BY", "Easy"],
  ["Find Followers Count", "GROUP BY", "Easy"],
  ["Biggest Single Number", "Subqueries", "Easy"],
  ["Customers Who Bought All Products", "GROUP BY", "Medium"],
  ["The Number of Employees Which Report to Each Employee", "Self Join", "Easy"],
  ["Primary Department for Each Employee", "Subqueries", "Easy"],
  ["Triangle Judgement", "Select", "Easy"],
  ["Product Price at a Given Date", "Subqueries", "Medium"],
  ["Last Person to Fit in the Bus", "Window Functions", "Medium"],
  ["Count Salary Categories", "Aggregate Functions", "Medium"],
  ["Exchange Seats", "Subqueries", "Medium"],
  ["Movie Rating", "GROUP BY", "Medium"],
  ["Restaurant Growth", "Window Functions", "Medium"],
  ["Friend Requests II: Who Has the Most Friends", "GROUP BY", "Medium"],
  ["Investments in 2016", "Subqueries", "Medium"],
  ["Delete Duplicate Emails", "Query Optimization", "Easy"],
];

const aptitudeTopics = [
  "Percentages", "Profit and Loss", "Time and Work", "Time, Speed and Distance",
  "Ratio and Proportion", "Averages", "Probability", "Permutations and Combinations",
  "Simple Interest", "Compound Interest", "Number Systems", "Number Series",
  "Coding and Decoding", "Blood Relations", "Seating Arrangements", "Syllogisms",
  "Direction Sense", "Data Interpretation", "Verbal Ability", "Ages & Mixtures",
];

const systemDesignTopics = [
  "URL Shortener", "Chat Application", "Notification Service", "Rate Limiter",
  "File Storage System", "Food Delivery Application", "E-Commerce Platform",
  "Job Recommendation Platform", "Online Coding Platform", "Video Streaming Platform",
  "Payment Processing System", "Distributed Cache", "Search Autocomplete",
  "Logging and Monitoring System", "Online Examination Platform", "Real-Time Cricket Score App",
  "Ride Sharing Backend", "Ticket Booking System", "News Feed System", "Web Crawler",
  "Distributed Lock Service", "API Gateway", "Key-Value Store", "Leaderboard Service",
  "Metrics Aggregation Pipeline",
];

const buildPracticeCatalog50 = () => {
  const questions = [];

  // 50 DSA
  dsaTopics.forEach(([title, topic, difficulty, desc], idx) => {
    questions.push({
      title,
      questionType: "coding",
      category: "DSA",
      topic,
      difficulty,
      tags: [topic, "DSA"],
      companies: idx % 2 === 0 ? ["Amazon", "Microsoft", "TCS"] : ["Google", "Infosys", "Accenture"],
      description: `${desc}\n\nImplement an optimal solution and analyze its time and space complexity.`,
      inputFormat: "Standard input parameters",
      outputFormat: "Expected return value",
      constraints: ["1 <= n <= 10^5"],
      sampleCases: [{ input: "Sample Input", output: "Sample Output", explanation: "Verify edge cases." }],
      starterCode: {
        java: `class Solution {\n    public void solve() {\n        // Write your Java solution\n    }\n}`,
        python: `class Solution:\n    def solve(self):\n        pass`,
        javascript: `var solve = function() {\n    // Write your JS solution\n};`,
      },
      hints: [`Consider using ${topic} to optimize time complexity.`],
      solutionApproach: `Apply ${topic} pattern for optimal time/space complexity.`,
    });
  });

  // 50 SQL
  sqlTopics.forEach(([title, topic, difficulty], idx) => {
    questions.push({
      title: `SQL: ${title}`,
      questionType: "coding",
      category: "SQL",
      topic,
      difficulty,
      tags: ["SQL", topic],
      companies: idx % 2 === 0 ? ["TCS", "Infosys", "Cognizant"] : ["Amazon", "Oracle"],
      description: `Write a SQL query to solve: ${title}.\n\nEnsure NULL values and edge cases are handled cleanly.`,
      inputFormat: "Relational database tables",
      outputFormat: "Result set columns",
      constraints: ["Standard ANSI SQL / PostgreSQL"],
      sampleCases: [{ input: "Sample rows", output: "Expected rows", explanation: `Uses ${topic}.` }],
      starterCode: {
        sql: `-- Write your SQL query for ${title}\nSELECT * FROM table_name;`,
      },
      hints: [`Use ${topic} carefully and verify NULL handling.`],
      solutionApproach: `Solve using ${topic} with proper grouping/filtering.`,
    });
  });

  // 50 Aptitude
  for (let i = 0; i < 50; i++) {
    const topic = aptitudeTopics[i % aptitudeTopics.length];
    const num = i + 1;
    questions.push({
      title: `Aptitude #${num}: ${topic} Problem`,
      questionType: "mcq",
      category: "Aptitude",
      topic,
      difficulty: i % 3 === 0 ? "Easy" : i % 3 === 1 ? "Medium" : "Hard",
      tags: ["Aptitude", topic],
      companies: ["TCS", "Infosys", "Wipro", "Accenture"],
      description: `Placement aptitude practice question #${num} covering ${topic}.`,
      options: ["Option A", "Option B", "Option C", "Option D"],
      correctOption: i % 4,
      answerExplanation: `Step-by-step ${topic} reasoning leads to Option ${["A", "B", "C", "D"][i % 4]}.`,
    });
  }

  // 50 System Design
  for (let i = 0; i < 50; i++) {
    const base = systemDesignTopics[i % systemDesignTopics.length];
    const variant = i < 25 ? "High-Level Design" : "Low-Level Design & Scaling";
    questions.push({
      title: `Design ${base} (${variant})`,
      questionType: "system-design",
      category: "System Design",
      topic: i < 25 ? "High-Level Design" : "Low-Level Design",
      difficulty: i % 3 === 0 ? "Easy" : i % 3 === 1 ? "Medium" : "Hard",
      tags: ["System Design", variant],
      companies: ["Amazon", "Google", "Microsoft", "Flipkart"],
      description: `Design a scalable ${base} focusing on ${variant}, database schema, APIs, caching, and trade-offs.`,
      hints: ["Start with functional and non-functional requirements, then estimate scale."],
      solutionApproach: `Discuss API gateway, storage partitioning, caching, and failure handling for ${base}.`,
    });
  }

  return questions;
};

module.exports = { buildPracticeCatalog50 };
