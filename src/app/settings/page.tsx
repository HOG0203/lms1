import { ProfileForm } from "@/components/profile-form";

export default function SettingsPage() {
  return (
    <div className="container mx-auto py-10 max-w-2xl px-4">
      <h1 className="text-3xl font-bold mb-2 font-headline">개인정보 수정</h1>
      <p className="text-muted-foreground mb-8">
        계정 정보를 관리하고 비밀번호를 변경할 수 있습니다.
      </p>
      
      <div className="bg-white p-6 rounded-lg border shadow-sm">
        <ProfileForm />
      </div>
    </div>
  );
}
