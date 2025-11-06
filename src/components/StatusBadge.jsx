import { motion } from 'framer-motion';

const StatusBadge = ({ status, size = 'sm' }) => {
  const getStatusConfig = (status) => {
    switch (status?.toLowerCase()) {
      case 'paid':
      case 'completed':
      case 'active':
        return {
          bg: 'bg-green-500 bg-opacity-20',
          text: 'text-green-400',
          glow: 'shadow-green-500/25',
          dot: 'bg-green-400',
        };
      case 'pending':
      case 'processing':
        return {
          bg: 'bg-yellow-500 bg-opacity-20',
          text: 'text-yellow-400',
          glow: 'shadow-yellow-500/25',
          dot: 'bg-yellow-400',
        };
      case 'overdue':
      case 'failed':
      case 'inactive':
        return {
          bg: 'bg-red-500 bg-opacity-20',
          text: 'text-red-400',
          glow: 'shadow-red-500/25',
          dot: 'bg-red-400',
        };
      case 'partial':
      case 'partially_paid':
        return {
          bg: 'bg-blue-500 bg-opacity-20',
          text: 'text-blue-400',
          glow: 'shadow-blue-500/25',
          dot: 'bg-blue-400',
        };
      default:
        return {
          bg: 'bg-gray-500 bg-opacity-20',
          text: 'text-gray-400',
          glow: 'shadow-gray-500/25',
          dot: 'bg-gray-400',
        };
    }
  };

  const config = getStatusConfig(status);
  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base',
  };

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`inline-flex items-center space-x-2 ${config.bg} ${config.text} ${config.glow} ${sizeClasses[size]} rounded-full border border-current border-opacity-20 backdrop-blur-sm`}
    >
      <motion.div
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 2, repeat: Infinity }}
        className={`w-2 h-2 ${config.dot} rounded-full`}
      />
      <span className="font-medium capitalize">{status?.replace('_', ' ')}</span>
    </motion.div>
  );
};

export default StatusBadge;