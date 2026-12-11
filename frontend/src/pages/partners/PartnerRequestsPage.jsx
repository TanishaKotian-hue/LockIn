import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Users,
  UserCheck,
  UserPlus,
  Check,
  X,
  MessageCircle,
  ArrowLeft,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  getPendingRequests,
  getConnections,
  respondToConnection,
} from '../../api/users';
import { getOrCreatePrivateConversation } from '../../api/messages';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { Spinner } from '../../components/ui/Spinner';

export function PartnerRequestsPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('received');
  const [loading, setLoading] = useState(true);

  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [connections, setConnections] = useState([]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [pendingRes, connRes] = await Promise.all([
        getPendingRequests(),
        getConnections(),
      ]);

      const pend = pendingRes.data || {};
      setReceived(pend.received || []);
      setSent(pend.sent || []);

      const conns = connRes.data?.connections || connRes.data || [];
      setConnections(conns);
    } catch (err) {
      console.error('Failed to load connections', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleResponse = async (connId, status) => {
    try {
      await respondToConnection(connId, status);
      toast.success(`Connection request ${status}`);
      fetchData();
    } catch (err) {
      toast.error('Failed to update request');
    }
  };

  const handleStartChat = async (targetUserId) => {
    try {
      const res = await getOrCreatePrivateConversation(targetUserId);
      const conv = res.data?.conversation || res.data;
      navigate(`/messages/${conv._id}`);
    } catch (err) {
      toast.error('Failed to start chat. Ensure you are connected.');
    }
  };

  if (loading) {
    return <Spinner fullScreen label="Loading connections..." />;
  }

  return (
    <div className="space-y-6">
      <Link
        to="/partners"
        className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Study Partners
      </Link>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-text">
            Connections & Requests
          </h1>
          <p className="text-xs sm:text-sm text-text-muted mt-0.5">
            Manage your student study network and review incoming partnership invitations.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border gap-6 text-sm font-semibold">
        <button
          onClick={() => setActiveTab('received')}
          className={`py-3 border-b-2 transition-colors cursor-pointer ${
            activeTab === 'received'
              ? 'border-primary text-primary'
              : 'border-transparent text-text-muted hover:text-text'
          }`}
        >
          Received Requests ({received.length})
        </button>
        <button
          onClick={() => setActiveTab('sent')}
          className={`py-3 border-b-2 transition-colors cursor-pointer ${
            activeTab === 'sent'
              ? 'border-primary text-primary'
              : 'border-transparent text-text-muted hover:text-text'
          }`}
        >
          Sent Requests ({sent.length})
        </button>
        <button
          onClick={() => setActiveTab('connections')}
          className={`py-3 border-b-2 transition-colors cursor-pointer ${
            activeTab === 'connections'
              ? 'border-primary text-primary'
              : 'border-transparent text-text-muted hover:text-text'
          }`}
        >
          My Study Network ({connections.length})
        </button>
      </div>

      {/* Received Requests */}
      {activeTab === 'received' && (
        <div className="space-y-3">
          {received.length > 0 ? (
            received.map((req) => (
              <div
                key={req._id}
                className="rounded-2xl border border-border bg-surface p-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <Avatar
                    src={req.requester?.profilePicture}
                    name={req.requester?.name}
                    size="md"
                  />
                  <div>
                    <Link
                      to={`/users/${req.requester?._id}`}
                      className="text-sm font-bold text-text hover:text-primary transition-colors"
                    >
                      {req.requester?.name}
                    </Link>
                    <p className="text-xs text-text-muted">
                      {req.requester?.college} • {req.requester?.course} (Year {req.requester?.yearOfStudy})
                    </p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleResponse(req._id, 'accepted')}
                  >
                    <Check className="h-4 w-4 mr-1" /> Accept
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleResponse(req._id, 'rejected')}
                    className="text-danger"
                  >
                    <X className="h-4 w-4 mr-1" /> Decline
                  </Button>
                </div>
              </div>
            ))
          ) : (
            <EmptyState
              icon={UserPlus}
              title="No pending requests"
              description="When other students send you connection requests, they'll show up here."
            />
          )}
        </div>
      )}

      {/* Sent Requests */}
      {activeTab === 'sent' && (
        <div className="space-y-3">
          {sent.length > 0 ? (
            sent.map((req) => (
              <div
                key={req._id}
                className="rounded-2xl border border-border bg-surface p-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <Avatar
                    src={req.recipient?.profilePicture}
                    name={req.recipient?.name}
                    size="md"
                  />
                  <div>
                    <Link
                      to={`/users/${req.recipient?._id}`}
                      className="text-sm font-bold text-text hover:text-primary"
                    >
                      {req.recipient?.name}
                    </Link>
                    <p className="text-xs text-text-muted">
                      {req.recipient?.college} • {req.recipient?.course}
                    </p>
                  </div>
                </div>
                <Badge variant="warning">Request Pending</Badge>
              </div>
            ))
          ) : (
            <EmptyState
              icon={UserCheck}
              title="No sent requests"
              description="Explore the Study Partner Finder to discover and connect with peers."
            />
          )}
        </div>
      )}

      {/* My Connections Network */}
      {activeTab === 'connections' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {connections.length > 0 ? (
            connections.map((conn) => {
              // Target is either requester or recipient (whichever is not self)
              const partner = conn.targetUser || conn.requester || conn.recipient;
              if (!partner) return null;

              return (
                <div
                  key={conn._id}
                  className="rounded-2xl border border-border bg-surface p-5 space-y-4 flex flex-col justify-between"
                >
                  <div className="flex items-center gap-3">
                    <Avatar
                      src={partner.profilePicture}
                      name={partner.name}
                      size="lg"
                    />
                    <div className="min-w-0">
                      <Link
                        to={`/users/${partner._id}`}
                        className="text-sm font-bold text-text hover:text-primary truncate block"
                      >
                        {partner.name}
                      </Link>
                      <p className="text-xs text-text-muted truncate">
                        {partner.course || 'Student'}
                      </p>
                      <p className="text-[11px] text-text-muted truncate">
                        {partner.college}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2 border-t border-border">
                    <Link to={`/users/${partner._id}`} className="flex-1">
                      <Button variant="secondary" size="sm" className="w-full text-xs">
                        Profile
                      </Button>
                    </Link>
                    <Button
                      variant="primary"
                      size="sm"
                      className="flex-1 text-xs"
                      onClick={() => handleStartChat(partner._id)}
                    >
                      <MessageCircle className="h-3.5 w-3.5 mr-1" /> Message
                    </Button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-full">
              <EmptyState
                icon={Users}
                title="No connections yet"
                description="Connect with classmates to share notes, join study groups, and message directly."
                action={{
                  label: 'Find Study Partners',
                  onClick: () => navigate('/partners'),
                }}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default PartnerRequestsPage;
