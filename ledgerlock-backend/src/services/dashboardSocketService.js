/**
 * Dashboard Socket Service
 * Handles real-time updates for admin and lawyer dashboards
 */

class DashboardSocketService {
    constructor() {
        this.io = null;
    }

    /**
     * Initialize Socket.IO instance
     */
    initialize(io) {
        this.io = io;
        this.setupDashboardNamespace();
    }

    /**
     * Setup dashboard-specific namespace
     */
    setupDashboardNamespace() {
        if (!this.io) return;

        // Dashboard namespace for real-time updates
        const dashboardNamespace = this.io.of('/dashboard');

        dashboardNamespace.on('connection', (socket) => {
            console.log('Dashboard client connected:', socket.id);

            // Join user-specific room
            socket.on('join', (data) => {
                const { userId, role } = data;
                
                if (userId) {
                    socket.join(`user_${userId}`);
                    console.log(`User ${userId} joined dashboard room`);
                }

                // Join role-specific rooms
                if (role === 'admin') {
                    socket.join('admin_dashboard');
                    console.log('Admin joined admin dashboard room');
                } else if (role === 'investigator' || role === 'officer') {
                    socket.join('lawyer_dashboard');
                    console.log('Lawyer/Officer joined lawyer dashboard room');
                }
            });

            socket.on('disconnect', () => {
                console.log('Dashboard client disconnected:', socket.id);
            });
        });
    }

    /**
     * Emit real-time update to admin dashboard
     */
    emitToAdminDashboard(event, data) {
        if (!this.io) return;
        
        this.io.of('/dashboard').to('admin_dashboard').emit(event, {
            timestamp: new Date(),
            data
        });
    }

    /**
     * Emit real-time update to lawyer dashboard
     */
    emitToLawyerDashboard(event, data) {
        if (!this.io) return;
        
        this.io.of('/dashboard').to('lawyer_dashboard').emit(event, {
            timestamp: new Date(),
            data
        });
    }

    /**
     * Emit to specific user's dashboard
     */
    emitToUserDashboard(userId, event, data) {
        if (!this.io) return;
        
        this.io.of('/dashboard').to(`user_${userId}`).emit(event, {
            timestamp: new Date(),
            data
        });
    }

    /**
     * Broadcast new evidence upload
     */
    broadcastNewEvidence(evidence) {
        this.emitToAdminDashboard('evidence:new', evidence);
        
        // Also notify the uploader
        if (evidence.uploadedBy) {
            this.emitToUserDashboard(evidence.uploadedBy, 'evidence:uploaded', evidence);
        }
    }

    /**
     * Broadcast new access request
     */
    broadcastNewAccessRequest(request) {
        this.emitToAdminDashboard('access_request:new', request);
        
        // Notify the requester
        if (request.requestedBy) {
            this.emitToUserDashboard(request.requestedBy, 'access_request:created', request);
        }
    }

    /**
     * Broadcast access request decision
     */
    broadcastAccessRequestDecision(request) {
        this.emitToAdminDashboard('access_request:updated', request);
        
        // Notify the requester
        if (request.requestedBy) {
            this.emitToUserDashboard(
                request.requestedBy, 
                `access_request:${request.status}`, 
                request
            );
        }
    }

    /**
     * Broadcast new user registration
     */
    broadcastNewUser(user) {
        this.emitToAdminDashboard('user:new', {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            createdAt: user.createdAt
        });
    }

    /**
     * Broadcast audit trail activity
     */
    broadcastActivity(activity) {
        this.emitToAdminDashboard('activity:new', activity);
        
        // Notify involved users
        if (activity.performedBy) {
            this.emitToUserDashboard(activity.performedBy, 'activity:logged', activity);
        }
    }

    /**
     * Broadcast system health update
     */
    broadcastSystemHealth(healthData) {
        this.emitToAdminDashboard('system:health', healthData);
    }

    /**
     * Broadcast dashboard statistics update
     */
    broadcastStatsUpdate(stats) {
        this.emitToAdminDashboard('stats:update', stats);
    }
}

module.exports = new DashboardSocketService();
