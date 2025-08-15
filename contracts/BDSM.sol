// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

/**
 * @title BDSM - Blockchain Debt Settlement Mechanism
 * @dev Full onchain group expense tracking with sabotage voting
 */
contract BDSM is Ownable, ReentrancyGuard {
    
    constructor() Ownable(msg.sender) {}
    
    struct Member {
        address wallet;
        string name;
        bool isActive;
    }
    
    struct Expense {
        uint256 id;
        address paidBy;
        uint256 amount;
        string description;
        uint256 timestamp;
        address[] participants; // Who was involved in this expense
        bool isSettled;
    }
    
    struct Group {
        bytes32 id;
        string name;
        address creator;
        Member[] members;
        Expense[] expenses;
        mapping(address => int256) balances; // Positive = owed money, Negative = owes money
        uint256 totalExpenses;
        bool isActive;
        
        // Sabotage mechanism
        bool sabotageActive;
        address sabotageInitiator;
        mapping(address => bool) sabotageVotes;
        uint256 sabotageVoteCount;
        uint256 sabotageDeadline;
        address randomPayer; // Selected if sabotage passes
        bool sabotageExecuted;
    }
    
    // State variables
    mapping(bytes32 => Group) public groups;
    mapping(address => bytes32[]) public userGroups;
    mapping(address => string) public userNames; // Maps wallet address to user name
    mapping(address => string) public userEmojis; // Maps wallet address to user emoji
    bytes32[] public allGroups;
    
    uint256 public constant SABOTAGE_VOTING_PERIOD = 24 hours;
    uint256 public constant SABOTAGE_THRESHOLD_PERCENT = 50; // 50% of members need to vote
    
    // Events
    event GroupCreated(bytes32 indexed groupId, string name, address indexed creator);
    event MemberAdded(bytes32 indexed groupId, address indexed member, string name);
    event ExpenseAdded(bytes32 indexed groupId, uint256 indexed expenseId, address indexed paidBy, uint256 amount);
    event DebtSettled(bytes32 indexed groupId, address indexed from, address indexed to, uint256 amount);
    event SabotageInitiated(bytes32 indexed groupId, address indexed initiator);
    event SabotageVoteCast(bytes32 indexed groupId, address indexed voter);
    event SabotageExecuted(bytes32 indexed groupId, address indexed randomPayer, uint256 totalAmount);
    event UserNameSet(address indexed user, string name);
    event UserEmojiSet(address indexed user, string emoji);
    event UserProfileSet(address indexed user, string name, string emoji);
    
    // Modifiers
    modifier onlyGroupMember(bytes32 groupId) {
        require(isGroupMember(groupId, msg.sender), "Not a group member");
        _;
    }
    
    modifier groupExists(bytes32 groupId) {
        require(groups[groupId].isActive, "Group does not exist");
        _;
    }
    
    // Set user name for the calling address
    function setUserName(string memory _name) external {
        require(bytes(_name).length > 0, "Name cannot be empty");
        require(bytes(_name).length <= 50, "Name too long");
        
        userNames[msg.sender] = _name;
        emit UserNameSet(msg.sender, _name);
    }
    
    // Set user emoji for the calling address
    function setUserEmoji(string memory _emoji) external {
        require(bytes(_emoji).length > 0, "Emoji cannot be empty");
        require(bytes(_emoji).length <= 10, "Emoji too long"); // Unicode emojis can be up to 4 bytes
        
        userEmojis[msg.sender] = _emoji;
        emit UserEmojiSet(msg.sender, _emoji);
    }
    
    // Set both user name and emoji in one transaction (for onboarding)
    function setUserProfile(string memory _name, string memory _emoji) external {
        require(bytes(_name).length > 0, "Name cannot be empty");
        require(bytes(_name).length <= 50, "Name too long");
        require(bytes(_emoji).length > 0, "Emoji cannot be empty");
        require(bytes(_emoji).length <= 10, "Emoji too long");
        
        userNames[msg.sender] = _name;
        userEmojis[msg.sender] = _emoji;
        
        emit UserProfileSet(msg.sender, _name, _emoji);
    }
    
    // Create a new group
    function createGroup(
        string memory _name,
        address[] memory _members,
        string[] memory _memberNames
    ) external returns (bytes32) {
        require(_members.length > 1, "Need at least 2 members");
        require(_members.length == _memberNames.length, "Members and names length mismatch");
        
        bytes32 groupId = keccak256(abi.encodePacked(_name, msg.sender, block.timestamp));
        
        Group storage newGroup = groups[groupId];
        newGroup.id = groupId;
        newGroup.name = _name;
        newGroup.creator = msg.sender;
        newGroup.isActive = true;
        
        // Add members
        for (uint256 i = 0; i < _members.length; i++) {
            // If member name is provided, use it; otherwise use stored name
            string memory memberName = bytes(_memberNames[i]).length > 0 
                ? _memberNames[i] 
                : userNames[_members[i]];
            
            newGroup.members.push(Member({
                wallet: _members[i],
                name: memberName,
                isActive: true
            }));
            userGroups[_members[i]].push(groupId);
            
            // Update stored name if provided
            if (bytes(_memberNames[i]).length > 0) {
                userNames[_members[i]] = _memberNames[i];
                emit UserNameSet(_members[i], _memberNames[i]);
            }
        }
        
        allGroups.push(groupId);
        
        emit GroupCreated(groupId, _name, msg.sender);
        
        return groupId;
    }
    
    // Add an expense to a group
    function addExpense(
        bytes32 groupId,
        uint256 amount,
        string memory description,
        address[] memory participants
    ) external onlyGroupMember(groupId) groupExists(groupId) {
        Group storage group = groups[groupId];
        
        require(participants.length > 0, "Need at least 1 participant");
        require(amount > 0, "Amount must be greater than 0");
        
        uint256 expenseId = group.expenses.length;
        
        group.expenses.push(Expense({
            id: expenseId,
            paidBy: msg.sender,
            amount: amount,
            description: description,
            timestamp: block.timestamp,
            participants: participants,
            isSettled: false
        }));
        
        // Calculate split amount per participant
        uint256 splitAmount = amount / participants.length;
        
        // Update balances
        group.balances[msg.sender] += int256(amount - splitAmount); // Payer gets credit minus their share
        
        for (uint256 i = 0; i < participants.length; i++) {
            if (participants[i] != msg.sender) {
                group.balances[participants[i]] -= int256(splitAmount); // Others owe money
            }
        }
        
        group.totalExpenses += amount;
        
        emit ExpenseAdded(groupId, expenseId, msg.sender, amount);
    }
    
    // Settle debt within a group
    function settleDebt(bytes32 groupId, address to) 
        external 
        payable 
        onlyGroupMember(groupId) 
        groupExists(groupId) 
        nonReentrant 
    {
        Group storage group = groups[groupId];
        
        require(msg.value > 0, "Must send ETH to settle debt");
        require(group.balances[msg.sender] < 0, "You don't owe money");
        require(group.balances[to] > 0, "Recipient is not owed money");
        
        int256 debtOwed = -group.balances[msg.sender];
        int256 amountOwedTo = group.balances[to];
        
        require(msg.value <= uint256(debtOwed), "Cannot pay more than owed");
        require(msg.value <= uint256(amountOwedTo), "Cannot pay more than recipient is owed");
        
        // Update balances
        group.balances[msg.sender] += int256(msg.value);
        group.balances[to] -= int256(msg.value);
        
        // Transfer ETH
        payable(to).transfer(msg.value);
        
        emit DebtSettled(groupId, msg.sender, to, msg.value);
    }
    
    // Initiate sabotage voting
    function initiateSabotage(bytes32 groupId) 
        external 
        onlyGroupMember(groupId) 
        groupExists(groupId) 
    {
        Group storage group = groups[groupId];
        
        require(!group.sabotageActive, "Sabotage already active");
        require(group.totalExpenses > 0, "No expenses to sabotage");
        
        group.sabotageActive = true;
        group.sabotageInitiator = msg.sender;
        group.sabotageVoteCount = 1; // Initiator's vote
        group.sabotageVotes[msg.sender] = true;
        group.sabotageDeadline = block.timestamp + SABOTAGE_VOTING_PERIOD;
        
        emit SabotageInitiated(groupId, msg.sender);
    }
    
    // Vote for sabotage
    function voteForSabotage(bytes32 groupId) 
        external 
        onlyGroupMember(groupId) 
        groupExists(groupId) 
    {
        Group storage group = groups[groupId];
        
        require(group.sabotageActive, "No active sabotage");
        require(block.timestamp <= group.sabotageDeadline, "Voting period ended");
        require(!group.sabotageVotes[msg.sender], "Already voted");
        
        group.sabotageVotes[msg.sender] = true;
        group.sabotageVoteCount++;
        
        emit SabotageVoteCast(groupId, msg.sender);
    }
    
    // Execute sabotage if conditions are met
    function executeSabotage(bytes32 groupId) 
        external 
        onlyGroupMember(groupId) 
        groupExists(groupId) 
    {
        Group storage group = groups[groupId];
        
        require(group.sabotageActive, "No active sabotage");
        require(block.timestamp > group.sabotageDeadline, "Voting period not ended");
        require(!group.sabotageExecuted, "Sabotage already executed");
        
        uint256 requiredVotes = (group.members.length * SABOTAGE_THRESHOLD_PERCENT) / 100;
        require(group.sabotageVoteCount >= requiredVotes, "Not enough votes");
        
        // Select random payer using block hash
        uint256 randomIndex = uint256(keccak256(abi.encodePacked(
            block.timestamp, 
            block.difficulty, 
            groupId
        ))) % group.members.length;
        
        group.randomPayer = group.members[randomIndex].wallet;
        
        // Clear all balances and make the random person owe everything
        uint256 totalDebt = group.totalExpenses;
        for (uint256 i = 0; i < group.members.length; i++) {
            group.balances[group.members[i].wallet] = 0;
        }
        group.balances[group.randomPayer] = -int256(totalDebt);
        
        group.sabotageExecuted = true;
        
        emit SabotageExecuted(groupId, group.randomPayer, totalDebt);
    }
    
    // View functions
    function getGroup(bytes32 groupId) external view returns (
        string memory name,
        address creator,
        uint256 memberCount,
        uint256 expenseCount,
        uint256 totalExpenses,
        bool sabotageActive
    ) {
        Group storage group = groups[groupId];
        return (
            group.name,
            group.creator,
            group.members.length,
            group.expenses.length,
            group.totalExpenses,
            group.sabotageActive
        );
    }
    
    function getGroupMembers(bytes32 groupId) external view returns (Member[] memory) {
        return groups[groupId].members;
    }
    
    function getGroupExpenses(bytes32 groupId) external view returns (Expense[] memory) {
        return groups[groupId].expenses;
    }
    
    function getUserBalance(bytes32 groupId, address user) external view returns (int256) {
        return groups[groupId].balances[user];
    }
    
    function getUserGroups(address user) external view returns (bytes32[] memory) {
        return userGroups[user];
    }
    
    function isGroupMember(bytes32 groupId, address user) public view returns (bool) {
        Group storage group = groups[groupId];
        for (uint256 i = 0; i < group.members.length; i++) {
            if (group.members[i].wallet == user && group.members[i].isActive) {
                return true;
            }
        }
        return false;
    }
    
    function getAllGroups() external view returns (bytes32[] memory) {
        return allGroups;
    }
    
    function getUserName(address user) external view returns (string memory) {
        return userNames[user];
    }
    
    function getUserEmoji(address user) external view returns (string memory) {
        return userEmojis[user];
    }
    
    function getUserProfile(address user) external view returns (string memory name, string memory emoji) {
        return (userNames[user], userEmojis[user]);
    }
    
    function getUserNames(address[] memory users) external view returns (string[] memory) {
        string[] memory names = new string[](users.length);
        for (uint256 i = 0; i < users.length; i++) {
            names[i] = userNames[users[i]];
        }
        return names;
    }
    
    function getUserEmojis(address[] memory users) external view returns (string[] memory) {
        string[] memory emojis = new string[](users.length);
        for (uint256 i = 0; i < users.length; i++) {
            emojis[i] = userEmojis[users[i]];
        }
        return emojis;
    }
    
    function getUserProfiles(address[] memory users) external view returns (string[] memory names, string[] memory emojis) {
        names = new string[](users.length);
        emojis = new string[](users.length);
        for (uint256 i = 0; i < users.length; i++) {
            names[i] = userNames[users[i]];
            emojis[i] = userEmojis[users[i]];
        }
        return (names, emojis);
    }
}
