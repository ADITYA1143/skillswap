import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import AppLayout from "../components/AppLayout";
import ProfileDetailsForm from "../components/ProfileDetailsForm";
import SkillManager from "../components/SkillManager";

function EditProfile() {
  return (
    <AppLayout
      title="Edit Profile & Skills"
      subtitle="Update your bio, academic info, offered skills, and learning goals"
    >
      <div className="space-y-6">
        <div>
          <Link
            to="/profile"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-secondary hover:text-cobalt-700 dark:hover:text-cobalt-300 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to My Profile
          </Link>
        </div>

        <ProfileDetailsForm submitLabel="Save Profile Changes" />

        <SkillManager mode="offered" />

        <SkillManager mode="wanted" />
      </div>
    </AppLayout>
  );
}

export default EditProfile;
