// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract EvidenceLocker {
    struct Evidence {
        uint256 id;
        string ipfsHash;
        address owner;
        uint256 timestamp;
        bool isActive;
    }

    struct AccessLog {
        address user;
        uint256 timestamp;
        string action;
    }

    mapping(uint256 => Evidence) public evidences;
    mapping(uint256 => AccessLog[]) public accessLogs;
    mapping(uint256 => mapping(address => bool)) public authorizedUsers;
    
    uint256 public evidenceCount;
    address public admin;

    event EvidenceAdded(
        uint256 indexed evidenceId,
        string ipfsHash,
        address indexed owner,
        uint256 timestamp
    );

    event OwnershipTransferred(
        uint256 indexed evidenceId,
        address indexed from,
        address indexed to,
        uint256 timestamp
    );

    event AccessGranted(
        uint256 indexed evidenceId,
        address indexed user,
        uint256 timestamp
    );

    event EvidenceViewed(
        uint256 indexed evidenceId,
        address indexed viewer,
        uint256 timestamp
    );

    modifier onlyOwner(uint256 _evidenceId) {
        require(
            evidences[_evidenceId].owner == msg.sender || msg.sender == admin,
            "Not authorized: Only owner or admin"
        );
        _;
    }

    modifier onlyAuthorized(uint256 _evidenceId) {
        require(
            evidences[_evidenceId].owner == msg.sender ||
            authorizedUsers[_evidenceId][msg.sender] ||
            msg.sender == admin,
            "Not authorized to access this evidence"
        );
        _;
    }

    modifier evidenceExists(uint256 _evidenceId) {
        require(_evidenceId < evidenceCount, "Evidence does not exist");
        require(evidences[_evidenceId].isActive, "Evidence is not active");
        _;
    }

    constructor() {
        admin = msg.sender;
        evidenceCount = 0;
    }

    function addEvidence(string memory _ipfsHash, uint256 _evidenceId) public returns (uint256) {
        require(bytes(_ipfsHash).length > 0, "IPFS hash cannot be empty");

        evidences[evidenceCount] = Evidence({
            id: _evidenceId,
            ipfsHash: _ipfsHash,
            owner: msg.sender,
            timestamp: block.timestamp,
            isActive: true
        });

        accessLogs[evidenceCount].push(AccessLog({
            user: msg.sender,
            timestamp: block.timestamp,
            action: "created"
        }));

        emit EvidenceAdded(evidenceCount, _ipfsHash, msg.sender, block.timestamp);

        evidenceCount++;
        return evidenceCount - 1;
    }

    function transferOwnership(uint256 _evidenceId, address _to) 
        public 
        evidenceExists(_evidenceId)
        onlyOwner(_evidenceId) 
    {
        require(_to != address(0), "Invalid address");
        require(_to != evidences[_evidenceId].owner, "Already the owner");

        address previousOwner = evidences[_evidenceId].owner;
        evidences[_evidenceId].owner = _to;

        accessLogs[_evidenceId].push(AccessLog({
            user: msg.sender,
            timestamp: block.timestamp,
            action: "transferred"
        }));

        emit OwnershipTransferred(_evidenceId, previousOwner, _to, block.timestamp);
    }

    function grantAccess(uint256 _evidenceId, address _user) 
        public 
        evidenceExists(_evidenceId)
        onlyOwner(_evidenceId) 
    {
        require(_user != address(0), "Invalid address");
        require(!authorizedUsers[_evidenceId][_user], "User already has access");

        authorizedUsers[_evidenceId][_user] = true;

        accessLogs[_evidenceId].push(AccessLog({
            user: _user,
            timestamp: block.timestamp,
            action: "access_granted"
        }));

        emit AccessGranted(_evidenceId, _user, block.timestamp);
    }

    function revokeAccess(uint256 _evidenceId, address _user) 
        public 
        evidenceExists(_evidenceId)
        onlyOwner(_evidenceId) 
    {
        require(authorizedUsers[_evidenceId][_user], "User does not have access");
        authorizedUsers[_evidenceId][_user] = false;
    }

    function viewEvidence(uint256 _evidenceId) 
        public 
        evidenceExists(_evidenceId)
        onlyAuthorized(_evidenceId)
        returns (string memory) 
    {
        accessLogs[_evidenceId].push(AccessLog({
            user: msg.sender,
            timestamp: block.timestamp,
            action: "viewed"
        }));

        emit EvidenceViewed(_evidenceId, msg.sender, block.timestamp);

        return evidences[_evidenceId].ipfsHash;
    }

    function getEvidence(uint256 _evidenceId) 
        public 
        view 
        evidenceExists(_evidenceId)
        returns (
            uint256 id,
            string memory ipfsHash,
            address owner,
            uint256 timestamp,
            bool isActive
        ) 
    {
        Evidence memory evidence = evidences[_evidenceId];
        return (
            evidence.id,
            evidence.ipfsHash,
            evidence.owner,
            evidence.timestamp,
            evidence.isActive
        );
    }

    function getAccessLogs(uint256 _evidenceId) 
        public 
        view 
        evidenceExists(_evidenceId)
        onlyAuthorized(_evidenceId)
        returns (AccessLog[] memory) 
    {
        return accessLogs[_evidenceId];
    }

    function hasAccess(uint256 _evidenceId, address _user) 
        public 
        view 
        returns (bool) 
    {
        return evidences[_evidenceId].owner == _user || 
               authorizedUsers[_evidenceId][_user] ||
               _user == admin;
    }

    function deactivateEvidence(uint256 _evidenceId) 
        public 
        evidenceExists(_evidenceId)
        onlyOwner(_evidenceId) 
    {
        evidences[_evidenceId].isActive = false;
    }
}
