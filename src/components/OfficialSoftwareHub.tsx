import React from "react";
import { SoftwareHub } from "./SoftwareHub";

interface OfficialSoftwareHubProps {
  addToast?: (msg: string, type?: string) => void;
  user?: any;
  userProfile?: any;
  onOpenAdminPanel?: () => void;
}

export const OfficialSoftwareHub: React.FC<OfficialSoftwareHubProps> = ({
  addToast,
  user,
  userProfile,
  onOpenAdminPanel,
}) => {
  return (
    <div className="space-y-4">
      <SoftwareHub
        user={user}
        userProfile={userProfile}
        addToast={addToast}
        onOpenAdminPanel={onOpenAdminPanel}
      />
    </div>
  );
};

export default OfficialSoftwareHub;
