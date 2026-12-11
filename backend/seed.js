require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Models
const User = require('./models/User');
const Group = require('./models/Group');
const GroupJoinRequest = require('./models/GroupJoinRequest');
const Material = require('./models/Material');
const Post = require('./models/Post');
const Comment = require('./models/Comment');
const Connection = require('./models/Connection');
const Task = require('./models/Task');
const Conversation = require('./models/Conversation');
const Message = require('./models/Message');
const Notification = require('./models/Notification');
const Report = require('./models/Report');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/lockin';

async function seedDatabase() {
  try {
    console.log('Connecting to MongoDB at:', MONGO_URI);
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB. Clearing existing collections...');

    // Clear all collections
    await Promise.all([
      User.deleteMany({}),
      Group.deleteMany({}),
      GroupJoinRequest.deleteMany({}),
      Material.deleteMany({}),
      Post.deleteMany({}),
      Comment.deleteMany({}),
      Connection.deleteMany({}),
      Task.deleteMany({}),
      Conversation.deleteMany({}),
      Message.deleteMany({}),
      Notification.deleteMany({}),
      Report.deleteMany({}),
    ]);

    console.log('Collections cleared. Seeding users...');

    // 1. Create Admin User
    const studentPasswordHash = await bcrypt.hash('Student@123', 10);

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@lockin.com',
      password: 'Admin@123', // Hashed automatically by UserSchema pre-save hook
      role: 'admin',
      college: 'LockIn University',
      course: 'Platform Administration',
      yearOfStudy: 1,
      isProfileSetup: true,
      bio: 'Platform administrator keeping student collaborations safe and productive.',
      skills: ['Platform Management', 'Moderation', 'Community Support'],
      interests: ['EdTech', 'Open Source', 'System Architecture'],
      subjects: ['Administration', 'Security'],
      academicGoals: 'Maintain a thriving and safe student ecosystem.',
    });

    // 2. Create 9 Students
    const studentsData = [
      {
        name: 'Alice Chen',
        email: 'alice@university.edu',
        password: studentPasswordHash,
        role: 'student',
        college: 'Stanford University',
        course: 'Computer Science',
        yearOfStudy: 2,
        isProfileSetup: true,
        bio: 'Passionate about full-stack web development and distributed systems.',
        skills: ['React', 'JavaScript', 'Node.js', 'Tailwind CSS'],
        interests: ['Web Development', 'AI Research', 'Hackathons'],
        subjects: ['Data Structures', 'Algorithms', 'React', 'Database Systems'],
        academicGoals: 'Land a software engineering internship and master cloud architectures.',
      },
      {
        name: 'Bob Martinez',
        email: 'bob@university.edu',
        password: studentPasswordHash,
        role: 'student',
        college: 'Stanford University',
        course: 'Computer Science',
        yearOfStudy: 3,
        isProfileSetup: true,
        bio: 'Algorithms nerd, competitive programmer, and open-source enthusiast.',
        skills: ['C++', 'Python', 'Algorithms', 'Data Structures'],
        interests: ['Competitive Programming', 'Robotics', 'Systems'],
        subjects: ['Algorithms', 'Operating Systems', 'Computer Networks'],
        academicGoals: 'Reach Candidate Master on Codeforces and complete my systems thesis.',
      },
      {
        name: 'Priya Sharma',
        email: 'priya@university.edu',
        password: studentPasswordHash,
        role: 'student',
        college: 'Stanford University',
        course: 'Mathematics',
        yearOfStudy: 1,
        isProfileSetup: true,
        bio: 'First year math student fascinated by machine learning mathematics and calculus.',
        skills: ['Calculus', 'Linear Algebra', 'Python', 'NumPy'],
        interests: ['Machine Learning', 'Statistics', 'Data Science'],
        subjects: ['Linear Algebra', 'Calculus', 'Probability', 'Python'],
        academicGoals: 'Publish an undergraduate research paper in geometric deep learning.',
      },
      {
        name: 'James Wilson',
        email: 'james@university.edu',
        password: studentPasswordHash,
        role: 'student',
        college: 'MIT',
        course: 'Physics',
        yearOfStudy: 4,
        isProfileSetup: true,
        bio: 'Senior physics major researching computational quantum mechanics.',
        skills: ['Quantum Mechanics', 'Python', 'LaTeX', 'Data Analysis'],
        interests: ['Quantum Computing', 'Astronomy', 'Simulations'],
        subjects: ['Quantum Physics', 'Thermodynamics', 'Differential Equations'],
        academicGoals: 'Get accepted into a top tier Physics PhD program.',
      },
      {
        name: 'Sofia Rodriguez',
        email: 'sofia@university.edu',
        password: studentPasswordHash,
        role: 'student',
        college: 'Stanford University',
        course: 'Computer Science',
        yearOfStudy: 2,
        isProfileSetup: true,
        bio: 'Cybersecurity explorer and backend web enthusiast.',
        skills: ['Network Security', 'Cryptography', 'Go', 'React'],
        interests: ['Cybersecurity', 'Open Source', 'CTF Competitions'],
        subjects: ['Computer Networks', 'Operating Systems', 'React', 'Cryptography'],
        academicGoals: 'Earn OSCP certification and lead our university CTF team.',
      },
      {
        name: 'Liam Patel',
        email: 'liam@university.edu',
        password: studentPasswordHash,
        role: 'student',
        college: 'UC Berkeley',
        course: 'Business Administration',
        yearOfStudy: 3,
        isProfileSetup: true,
        bio: 'Fintech entrepreneur and business analytics student.',
        skills: ['Financial Modeling', 'Excel', 'Marketing Strategy', 'Public Speaking'],
        interests: ['Entrepreneurship', 'Venture Capital', 'FinTech'],
        subjects: ['Corporate Finance', 'Marketing', 'Business Analytics'],
        academicGoals: 'Co-found a student productivity startup.',
      },
      {
        name: 'Emma Thompson',
        email: 'emma@university.edu',
        password: studentPasswordHash,
        role: 'student',
        college: 'UC Berkeley',
        course: 'Psychology',
        yearOfStudy: 2,
        isProfileSetup: true,
        bio: 'Cognitive psychology researcher studying learning habits and memory retention.',
        skills: ['SPSS', 'Research Design', 'Academic Writing', 'Statistics'],
        interests: ['Cognitive Science', 'Mental Health', 'Study Optimization'],
        subjects: ['Cognitive Psychology', 'Statistics', 'Developmental Psychology'],
        academicGoals: 'Conduct a peer-reviewed study on spaced repetition techniques.',
      },
      {
        name: 'Noah Kim',
        email: 'noah@university.edu',
        password: studentPasswordHash,
        role: 'student',
        college: 'Stanford University',
        course: 'Computer Science',
        yearOfStudy: 1,
        isProfileSetup: true,
        bio: 'Freshman exploring mobile application development and game design.',
        skills: ['Flutter', 'Java', 'React Native', 'UI Design'],
        interests: ['Mobile Dev', 'Game Dev', 'Indie Hacking'],
        subjects: ['Intro to CS', 'Java', 'Calculus', 'React'],
        academicGoals: 'Ship my first mobile application to the App Store this year.',
      },
      {
        name: 'Zara Ahmed',
        email: 'zara@university.edu',
        password: studentPasswordHash,
        role: 'student',
        college: 'Stanford University',
        course: 'Design & Human-Computer Interaction',
        yearOfStudy: 3,
        isProfileSetup: true,
        bio: 'Product designer focusing on accessible education tools and design systems.',
        skills: ['Figma', 'User Research', 'Design Systems', 'CSS'],
        interests: ['UI/UX', 'Accessibility', 'Typography', 'Visual Design'],
        subjects: ['Human-Computer Interaction', 'Visual Design', 'Web Design'],
        academicGoals: 'Build an open-source design library for accessible learning tools.',
      },
    ];

    const students = await User.insertMany(studentsData);
    const [alice, bob, priya, james, sofia, liam, emma, noah, zara] = students;

    console.log('Seeding study groups...');

    // 3. Create Study Groups
    const group1 = await Group.create({
      name: 'React Developers Hub',
      description: 'Community for mastering modern React, component architecture, state management and Vite tooling.',
      category: 'Programming',
      tags: ['react', 'javascript', 'frontend', 'vite'],
      semester: 'Fall 2024',
      type: 'Public',
      creator: alice._id,
      members: [
        { user: alice._id, role: 'admin' },
        { user: sofia._id, role: 'member' },
        { user: noah._id, role: 'member' },
      ],
      announcements: [
        {
          text: 'Welcome everyone! We have weekly project review sessions every Thursday at 6 PM.',
          createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          pinnedBy: alice._id,
        },
      ],
    });

    const group2 = await Group.create({
      name: 'Algorithm Study Circle',
      description: 'Weekly problem solving group covering dynamic programming, graphs, trees, and time complexity optimization.',
      category: 'Computer Science',
      tags: ['algorithms', 'dsa', 'leetcode', 'graphs'],
      semester: 'Fall 2024',
      type: 'Public',
      creator: bob._id,
      members: [
        { user: bob._id, role: 'admin' },
        { user: alice._id, role: 'member' },
        { user: james._id, role: 'member' },
        { user: noah._id, role: 'member' },
      ],
      announcements: [
        {
          text: 'Midterm preparation contest is scheduled for Saturday. Practice DP problems on the Cheatsheet!',
          createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
          pinnedBy: bob._id,
        },
      ],
    });

    const group3 = await Group.create({
      name: 'ML & AI Research Group',
      description: 'Private reading and research circle diving deep into transformer architectures, attention mechanisms, and gradient optimization.',
      category: 'Artificial Intelligence',
      tags: ['machine-learning', 'deep-learning', 'math', 'python'],
      semester: 'Fall 2024',
      type: 'Private',
      creator: priya._id,
      members: [
        { user: priya._id, role: 'admin' },
        { user: alice._id, role: 'member' },
        { user: sofia._id, role: 'member' },
      ],
      announcements: [
        {
          text: 'Paper reading session: "Attention Is All You Need" this Sunday.',
          createdAt: new Date(),
          pinnedBy: priya._id,
        },
      ],
    });

    const group4 = await Group.create({
      name: 'Design Thinking & HCI Lab',
      description: 'Collaborative critique and design studio for Figma prototypes, UX heuristics, and interactive design.',
      category: 'Design',
      tags: ['ui-ux', 'figma', 'human-computer-interaction'],
      semester: 'Fall 2024',
      type: 'Public',
      creator: zara._id,
      members: [
        { user: zara._id, role: 'admin' },
        { user: emma._id, role: 'member' },
        { user: liam._id, role: 'member' },
      ],
      announcements: [],
    });

    // 4. Group Join Requests (for private group)
    await GroupJoinRequest.create([
      { group: group3._id, requester: james._id, status: 'pending' },
      { group: group3._id, requester: liam._id, status: 'pending' },
    ]);

    console.log('Seeding study materials...');

    // 5. Create Study Materials
    const materials = await Material.create([
      {
        title: 'React Hooks Complete Reference & Guide',
        subject: 'React',
        description: 'Comprehensive cheatsheet covering useState, useEffect, useMemo, useCallback and custom hooks with diagrams.',
        fileUrl: '/uploads/seed-material-react-hooks.pdf',
        fileName: 'react-hooks-reference.pdf',
        fileType: 'pdf',
        fileSize: 2450000,
        uploader: alice._id,
        group: group1._id,
        helpfulCount: 8,
        helpfulBy: [sofia._id, noah._id, bob._id, priya._id],
      },
      {
        title: 'Big-O Complexity & Data Structures Cheatsheet',
        subject: 'Algorithms',
        description: 'Time and space complexities for sorting, trees, hashing, graph traversals, and heap operations.',
        fileUrl: '/uploads/seed-material-big-o.pdf',
        fileName: 'big-o-complexity.pdf',
        fileType: 'pdf',
        fileSize: 1820000,
        uploader: bob._id,
        group: group2._id,
        helpfulCount: 12,
        helpfulBy: [alice._id, james._id, noah._id, priya._id],
      },
      {
        title: 'Mathematical Foundations of Neural Networks',
        subject: 'Machine Learning',
        description: 'Lecture notes covering backpropagation gradient derivations, loss functions, and matrix calculus.',
        fileUrl: '/uploads/seed-material-neural-math.pdf',
        fileName: 'neural-networks-foundations.pdf',
        fileType: 'pdf',
        fileSize: 3950000,
        uploader: priya._id,
        group: group3._id,
        helpfulCount: 7,
        helpfulBy: [alice._id, sofia._id, james._id],
      },
      {
        title: 'UI/UX Design Systems & Heuristics Slide Deck',
        subject: 'Design',
        description: 'Presentation deck on typography scales, color accessibility ratios, and Nielsen Norman 10 heuristics.',
        fileUrl: '/uploads/seed-material-design-heuristics.pptx',
        fileName: 'ui-ux-design-heuristics.pptx',
        fileType: 'pptx',
        fileSize: 5200000,
        uploader: zara._id,
        group: group4._id,
        helpfulCount: 6,
        helpfulBy: [emma._id, liam._id, alice._id],
      },
      {
        title: 'Graph Algorithms & Dynamic Programming Visualization',
        subject: 'Algorithms',
        description: 'Step by step illustrations of Dijkstra, Floyd-Warshall, and 2D DP knapsack table transitions.',
        fileUrl: '/uploads/seed-material-graph-dp.pdf',
        fileName: 'graph-dp-visualized.pdf',
        fileType: 'pdf',
        fileSize: 2900000,
        uploader: james._id,
        group: group2._id,
        helpfulCount: 9,
        helpfulBy: [bob._id, alice._id, noah._id],
      },
    ]);

    console.log('Seeding forum discussions & comments...');

    // 6. Create Forum Discussions (Posts)
    const post1 = await Post.create({
      title: 'What are the best resources and practices for learning modern React in 2024?',
      description: 'I am taking advanced web development this semester and want to build performant single page applications. Should I focus strictly on official docs, or are there recommended courses and books on state architectures?',
      subject: ['React', 'JavaScript', 'Web Dev'],
      group: group1._id,
      author: alice._id,
      upvotes: [sofia._id, noah._id, bob._id, priya._id],
      upvoteCount: 4,
      commentCount: 2,
    });

    const post2 = await Post.create({
      title: 'How do you approach solving hard Dynamic Programming problems without getting stuck?',
      description: 'Whenever I encounter multi-dimensional state transitions or tree DP, finding the optimal sub-structure formulation feels overwhelming. Any systematic frameworks or mental models that have helped you?',
      subject: ['Algorithms', 'DSA', 'Problem Solving'],
      group: group2._id,
      author: bob._id,
      upvotes: [alice._id, james._id, priya._id, noah._id],
      upvoteCount: 4,
      commentCount: 2,
    });

    const post3 = await Post.create({
      title: 'Deriving Backpropagation: Intuition behind matrix calculus and chain rule',
      description: 'Here is a quick summary breakdown of how the partial derivatives flow backwards through matrix multiplication in dense linear layers. Let me know if anyone wants to discuss the tensor dimensions!',
      subject: ['Machine Learning', 'Linear Algebra', 'Calculus'],
      group: group3._id,
      author: priya._id,
      upvotes: [alice._id, james._id, sofia._id],
      upvoteCount: 3,
      commentCount: 1,
    });

    const post4 = await Post.create({
      title: 'Study habit recommendations: Spaced repetition vs Pomodoro for marathon study sessions',
      description: 'From a cognitive psychology standpoint, interleaving subjects and taking structured 5-minute active breaks drastically improves long term retention compared to rote re-reading.',
      subject: ['Productivity', 'Psychology', 'Study Tips'],
      author: emma._id,
      upvotes: [liam._id, zara._id, alice._id, bob._id],
      upvoteCount: 4,
      commentCount: 2,
    });

    const post5 = await Post.create({
      title: 'Architectural tradeoffs: REST APIs vs GraphQL for student collaborative platforms',
      description: 'When designing real-time interactive apps with nested comments and social connections, how do you balance REST simplicity with GraphQL query flexibility?',
      subject: ['Web Dev', 'System Design', 'Backend'],
      author: sofia._id,
      upvotes: [alice._id, bob._id, noah._id],
      upvoteCount: 3,
      commentCount: 1,
    });

    // 7. Comments & Nested Replies
    const comment1 = await Comment.create({
      post: post1._id,
      author: sofia._id,
      content: 'The new react.dev interactive docs are unmatched. Pair them with Dan Abramov’s "Just JavaScript" mental models and you will have a rock-solid foundation.',
      upvotes: [alice._id, noah._id],
      upvoteCount: 2,
    });

    await Comment.create({
      post: post1._id,
      author: noah._id,
      parentComment: comment1._id,
      content: 'Seconded! Also check out Josh Comeau’s "Joy of React" interactive course — it covers rendering cycles and custom hooks beautifully.',
      upvotes: [alice._id],
      upvoteCount: 1,
    });

    const comment2 = await Comment.create({
      post: post2._id,
      author: alice._id,
      content: 'Always start with a top-down recursive solution with memoization first! Draw out the decision tree with branches, then convert it to bottom-up tabular DP once the base cases are crystal clear.',
      upvotes: [bob._id, james._id],
      upvoteCount: 2,
    });

    await Comment.create({
      post: post2._id,
      author: james._id,
      parentComment: comment2._id,
      content: 'And visualize the state table grid with pencil and paper for small N=3 or N=4. Check the "Graph Algorithms & DP Visualization" PDF on our group materials tab!',
      upvotes: [bob._id],
      upvoteCount: 1,
    });

    const comment3 = await Comment.create({
      post: post4._id,
      author: liam._id,
      content: 'Our business group uses 50-minute focus sprints followed by 10-minute check-ins. It keeps everyone accountable without burning out.',
      upvotes: [emma._id],
      upvoteCount: 1,
    });

    await Comment.create({
      post: post4._id,
      author: zara._id,
      parentComment: comment3._id,
      content: 'We use this in the Design Lab as well! Active breaks where you physically stand up and sketch give your brain time to synthesize complex layouts.',
      upvotes: [emma._id],
      upvoteCount: 1,
    });

    await Comment.create({
      post: post3._id,
      author: james._id,
      content: 'The Jacobian tensor dimensions were what initially confused me. Visualizing the gradients as the transpose of the forward pass weights made it click!',
      upvotes: [priya._id],
      upvoteCount: 1,
    });

    await Comment.create({
      post: post5._id,
      author: bob._id,
      content: 'For a collaboration platform like LockIn, REST APIs + Socket.IO for real-time events gives the best balance of caching, security, and developer ergonomics.',
      upvotes: [sofia._id, alice._id],
      upvoteCount: 2,
    });

    console.log('Seeding connections...');

    // 8. Create Connections
    await Connection.create([
      { requester: alice._id, recipient: sofia._id, status: 'accepted' },
      { requester: alice._id, recipient: noah._id, status: 'accepted' },
      { requester: bob._id, recipient: james._id, status: 'accepted' },
      { requester: emma._id, recipient: liam._id, status: 'accepted' },
      { requester: zara._id, recipient: sofia._id, status: 'pending' },
      { requester: noah._id, recipient: priya._id, status: 'pending' },
    ]);

    console.log('Seeding tasks & study planner...');

    // 9. Create Tasks
    const in3Days = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
    const in1Day = new Date(Date.now() + 1 * 24 * 60 * 60 * 1000);
    const in7Days = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const in5Days = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
    const in10Days = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000);

    await Task.create([
      {
        title: 'Complete React custom hooks lab assignment',
        description: 'Build useDebounce, useLocalStorage and useFetch custom hooks with full unit tests.',
        deadline: in3Days,
        priority: 'High',
        status: 'In Progress',
        owner: alice._id,
      },
      {
        title: 'Review pull requests for group collaborative project',
        description: 'Review responsive layout adjustments and ensure accessibility contrast passes WCAG AA.',
        deadline: in1Day,
        priority: 'High',
        status: 'Pending',
        owner: sofia._id,
      },
      {
        title: 'Prepare for Algorithms Midterm Exam',
        description: 'Practice dynamic programming, topological sorting and minimum spanning tree problems.',
        deadline: in7Days,
        priority: 'Medium',
        status: 'Pending',
        owner: bob._id,
      },
      {
        title: 'Submit Machine Learning research paper outline',
        description: 'Finalize references on transformer attention mechanisms and mathematical derivations.',
        deadline: in5Days,
        priority: 'High',
        status: 'In Progress',
        owner: priya._id,
      },
      {
        title: 'React Hub — Build demo collaborative dashboard',
        description: 'Group collaborative task: Alice leads architecture, Sofia handles auth security, Noah builds UI components.',
        deadline: in10Days,
        priority: 'Medium',
        status: 'Pending',
        owner: alice._id,
        group: group1._id,
        isGroupTask: true,
        assignedTo: [alice._id, sofia._id, noah._id],
      },
    ]);

    console.log('Seeding real-time conversations & messages...');

    // 10. Private & Group Conversations
    const privConv1 = await Conversation.create({
      type: 'private',
      participants: [alice._id, sofia._id],
      lastMessageAt: new Date(),
    });

    const m1 = await Message.create({
      conversation: privConv1._id,
      sender: alice._id,
      content: 'Hey Sofia! Did you get a chance to check the React hooks guide I uploaded?',
      readBy: [alice._id, sofia._id],
    });

    const m2 = await Message.create({
      conversation: privConv1._id,
      sender: sofia._id,
      content: 'Yes! The diagrams for useMemo dependencies are super clear. Thanks for putting it together!',
      readBy: [alice._id, sofia._id],
    });

    const m3 = await Message.create({
      conversation: privConv1._id,
      sender: alice._id,
      content: 'Awesome! Let me know if you want to pair program on the demo project this weekend.',
      readBy: [alice._id],
    });

    privConv1.lastMessage = m3._id;
    await privConv1.save();

    // Group Chat Conversation
    const groupConv1 = await Conversation.create({
      type: 'group',
      group: group1._id,
      participants: [alice._id, sofia._id, noah._id],
      lastMessageAt: new Date(),
    });

    const gm1 = await Message.create({
      conversation: groupConv1._id,
      sender: alice._id,
      content: 'Welcome to the React Developers Hub chat room!',
      readBy: [alice._id, sofia._id, noah._id],
    });

    const gm2 = await Message.create({
      conversation: groupConv1._id,
      sender: noah._id,
      content: 'Excited to be here! Working through Vite and Tailwind setup today.',
      readBy: [alice._id, sofia._id, noah._id],
    });

    groupConv1.lastMessage = gm2._id;
    await groupConv1.save();

    console.log('Seeding notifications...');

    // 11. Create Notifications
    await Notification.create([
      {
        recipient: alice._id,
        type: 'comment',
        message: 'Sofia Rodriguez commented on your discussion: "Best resources for learning React"',
        link: `/discussions/${post1._id}`,
        isRead: false,
      },
      {
        recipient: bob._id,
        type: 'comment',
        message: 'Alice Chen replied to your discussion on Dynamic Programming',
        link: `/discussions/${post2._id}`,
        isRead: false,
      },
      {
        recipient: priya._id,
        type: 'group_request',
        message: 'James Wilson sent a request to join ML & AI Research Group',
        link: `/groups/${group3._id}`,
        isRead: false,
      },
      {
        recipient: sofia._id,
        type: 'connection_request',
        message: 'Zara Ahmed sent you a study partner connection request',
        link: '/partners/requests',
        isRead: false,
      },
    ]);

    console.log('Seeding moderation reports...');

    // 12. Create Sample Moderation Reports
    await Report.create([
      {
        reporter: bob._id,
        targetType: 'post',
        targetId: post1._id,
        reason: 'Sample test report: Check if title is formatted correctly according to guidelines.',
        status: 'open',
      },
    ]);

    console.log('========================================================');
    console.log('✅ LockIn Database Seeding Complete!');
    console.log('========================================================');
    console.log('Demo Credentials:');
    console.log('  Admin User   : admin@lockin.com     / Admin@123');
    console.log('  Alice Chen   : alice@university.edu / Student@123');
    console.log('  Bob Martinez : bob@university.edu   / Student@123');
    console.log('  Priya Sharma : priya@university.edu / Student@123');
    console.log('  James Wilson : james@university.edu / Student@123');
    console.log('  Sofia R.     : sofia@university.edu / Student@123');
    console.log('  Liam Patel   : liam@university.edu  / Student@123');
    console.log('  Emma Thompson: emma@university.edu  / Student@123');
    console.log('  Noah Kim     : noah@university.edu  / Student@123');
    console.log('  Zara Ahmed   : zara@university.edu  / Student@123');
    console.log('========================================================');

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('❌ Error seeding database:', err);
    await mongoose.disconnect();
    process.exit(1);
  }
}

seedDatabase();
