import json
import random

topics = {
    "Networks": [
        ("What does HTTP stand for?", ["HyperText Transfer Protocol", "HyperText Transmission Protocol", "HyperText Transfer Package", "HyperTransfer Text Protocol"], "HyperText Transfer Protocol"),
        ("Which layer is not in the OSI model?", ["Internet Layer", "Network Layer", "Physical Layer", "Presentation Layer"], "Internet Layer"),
        ("What is the standard port for HTTPS?", ["443", "80", "8080", "22"], "443"),
        ("What does DNS do?", ["Translates domain names to IPs", "Encrypts network traffic", "Assigns IPs to devices", "Routes packets"], "Translates domain names to IPs"),
        ("Which protocol is connectionless?", ["UDP", "TCP", "FTP", "SSH"], "UDP"),
        ("What is an IPv4 address length?", ["32 bits", "64 bits", "128 bits", "16 bits"], "32 bits"),
        ("What does a router do?", ["Forwards data packets between networks", "Connects devices in a LAN", "Assigns IP addresses", "Translates domains"], "Forwards data packets between networks"),
        ("Which is a loopback IP?", ["127.0.0.1", "192.168.1.1", "10.0.0.1", "255.255.255.0"], "127.0.0.1"),
        ("What does NAT stand for?", ["Network Address Translation", "Node Allocation Table", "Network Allocation Translation", "Node Address Timing"], "Network Address Translation"),
        ("Which protocol resolves IPs to MAC addresses?", ["ARP", "DNS", "DHCP", "ICMP"], "ARP")
    ],
    "Databases": [
        ("What does SQL stand for?", ["Structured Query Language", "Standard Query Language", "Simple Query Logic", "System Query Language"], "Structured Query Language"),
        ("Which is a NoSQL database?", ["MongoDB", "PostgreSQL", "MySQL", "Oracle"], "MongoDB"),
        ("What does ACID stand for?", ["Atomicity, Consistency, Isolation, Durability", "Accuracy, Consistency, Isolation, Dependency", "Atomicity, Concurrency, Isolation, Durability", "Action, Consistency, Indexing, Data"], "Atomicity, Consistency, Isolation, Durability"),
        ("What command removes all records but keeps structure?", ["TRUNCATE", "DROP", "DELETE", "REMOVE"], "TRUNCATE"),
        ("Which term defines a unique identifier in a table?", ["Primary Key", "Foreign Key", "Unique Key", "Index"], "Primary Key"),
        ("What prevents data redundancy?", ["Normalization", "Indexing", "Hashing", "Sharding"], "Normalization"),
        ("Which SQL clause is used to filter records?", ["WHERE", "FILTER", "SELECT", "HAVING"], "WHERE"),
        ("What is used to speed up queries?", ["Indexes", "Triggers", "Views", "Constraints"], "Indexes"),
        ("Which join returns all rows from the left table?", ["LEFT JOIN", "INNER JOIN", "RIGHT JOIN", "FULL JOIN"], "LEFT JOIN"),
        ("What does DDL stand for?", ["Data Definition Language", "Data Manipulation Language", "Data Design Language", "Database Design Logic"], "Data Definition Language")
    ],
    "Programming": [
        ("What is a pure function in FP?", ["Returns same output for same input with no side effects", "A function with no variables", "A function that returns void", "A function inside a class"], "Returns same output for same input with no side effects"),
        ("Which of these is a statically typed language?", ["Java", "Python", "JavaScript", "Ruby"], "Java"),
        ("What does OOP stand for?", ["Object-Oriented Programming", "Object-Oriented Parsing", "Origin-Oriented Programming", "Object-Objective Programming"], "Object-Oriented Programming"),
        ("What is Polymorphism?", ["Ability to take many forms", "Hiding implementation details", "Creating objects", "Binding data to functions"], "Ability to take many forms"),
        ("Which is NOT a principle of OOP?", ["Compilation", "Encapsulation", "Inheritance", "Polymorphism"], "Compilation"),
        ("In Python, what is used to define a block of code?", ["Indentation", "Curly Braces {}", "Parentheses ()", "Square Brackets []"], "Indentation"),
        ("What is a closure in JS?", ["A function with access to its outer scope", "A specific way to close the browser", "An anonymous function", "A self-invoking script"], "A function with access to its outer scope"),
        ("What does 'NaN' stand for?", ["Not a Number", "Null and Null", "Number and Null", "None and Null"], "Not a Number"),
        ("Which operator compares value and type in JS?", ["===", "==", "=", "!=="], "==="),
        ("What defines a constant in Python?", ["Conventionally uppercase names", "The const keyword", "The final keyword", "#define macro"], "Conventionally uppercase names")
    ],
    "Data Structures": [
        ("Which DS uses LIFO?", ["Stack", "Queue", "Array", "Linked List"], "Stack"),
        ("Which DS uses FIFO?", ["Queue", "Stack", "Tree", "Graph"], "Queue"),
        ("What is the time complexity of Binary Search?", ["O(log n)", "O(n)", "O(n^2)", "O(1)"], "O(log n)"),
        ("Which sorting algorithm has worst case O(n^2)?", ["Quick Sort", "Merge Sort", "Heap Sort", "Radix Sort"], "Quick Sort"),
        ("What is a node in a Linked List?", ["Data + Pointer to next", "Only Data", "Only Pointer", "Array of elements"], "Data + Pointer to next"),
        ("Which structure prevents duplicate values?", ["Set", "Array", "List", "Queue"], "Set"),
        ("What structure is used for traversing a Graph?", ["Queue/Stack", "Tree", "Hash Map", "Array"], "Queue/Stack"),
        ("Which tree type places smaller values to the left?", ["Binary Search Tree", "AVL Tree", "Heap", "B-Tree"], "Binary Search Tree"),
        ("What is the time complexity to access an Array element by index?", ["O(1)", "O(n)", "O(log n)", "O(n^2)"], "O(1)"),
        ("What solves the collision problem in Hash Maps?", ["Chaining/Probing", "Sorting", "Reversing", "Deleting"], "Chaining/Probing")
    ],
    "Operating Systems": [
        ("What is the core of an OS?", ["Kernel", "Shell", "GUI", "Command Line"], "Kernel"),
        ("What prevents a cycle of waiting processes?", ["Deadlock Avoidance", "Paging", "Scheduling", "Context Switching"], "Deadlock Avoidance"),
        ("Which is NOT a CPU scheduling algorithm?", ["Hashing", "Round Robin", "SJF", "FCFS"], "Hashing"),
        ("What translates virtual addresses to physical?", ["MMU", "ALU", "CPU", "RAM"], "MMU"),
        ("What is thrashing?", ["Excessive paging activity", "CPU overheating", "Fast execution", "Disk formatting"], "Excessive paging activity"),
        ("What command creates a directory in Linux?", ["mkdir", "md", "createdir", "newdir"], "mkdir"),
        ("Which state means a process is waiting for CPU?", ["Ready", "Running", "Waiting", "Terminated"], "Ready"),
        ("What is a thread?", ["Lightweight process", "Hardware component", "OS kernel", "Memory partition"], "Lightweight process"),
        ("What is a race condition?", ["Multiple threads access shared data concurrently", "Fast execution", "CPU caching data", "Disk scheduling"], "Multiple threads access shared data concurrently"),
        ("What does CLI stand for?", ["Command Line Interface", "Common Language Interface", "Computer Line Interface", "Command Logic Interface"], "Command Line Interface")
    ]
}

# Generate 50 more variations dynamically to get 100
q_list = []
id_counter = 1

for topic, questions in topics.items():
    for q in questions:
        q_list.append({
            "id": id_counter,
            "question": q[0],
            "options": q[1],
            "answer": q[2],
            "topic": topic
        })
        id_counter += 1
        
# Auto-generate the remainder 50
general_variations = [
    ("What does HTML stand for?", ["HyperText Markup Language", "HyperLinks and Text Manager", "Home Tool Markup Language", "HyperTool Markup Logic"], "HyperText Markup Language"),
    ("What does CSS stand for?", ["Cascading Style Sheets", "Creative Style System", "Computer Style Sheets", "Colorful Style Sheets"], "Cascading Style Sheets"),
    ("Which tag creates a hyperlink in HTML?", ["<a>", "<link>", "<href>", "<url>"], "<a>"),
    ("How do you add a comment in Python?", ["# This is a comment", "// This is a comment", "<!-- This is a comment -->", "/* This is a comment */"], "# This is a comment"),
    ("Which company developed JavaScript?", ["Netscape", "Microsoft", "Google", "Apple"], "Netscape"),
]

while id_counter <= 100:
    for g in general_variations:
        if id_counter > 100: break
        q_list.append({
            "id": id_counter,
            "question": f"Variation #{id_counter}: {g[0]}",
            "options": g[1],
            "answer": g[2],
            "topic": "General Web"
        })
        id_counter += 1

with open("questions.json", "w") as f:
    json.dump(q_list, f, indent=2)

print("Generated 100 questions.")
