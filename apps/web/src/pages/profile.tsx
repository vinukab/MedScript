import { useState, useEffect } from "react";
import {
  Camera,
  Mail,
  Phone,
  MapPin,
  Award,
  Building,
  Save,
  Edit2,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/hooks/use-auth";
import api from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface DoctorProfileUpdate {
  name?: string;
  qualification?: string;
  medical_reg_no?: string;
  registration_council?: string;
  hospital_or_clinic_name?: string;
  hospital_or_clinic_address?: string;
  hospital_or_clinic_phone?: string;
  new_email?: string;
  phone_number?: string;
}

const mapUserToProfile = (data: any) => ({
  fullName: data.name || "",
  email: data.email || "",
  phone: data.phone_number || "",
  slmcNumber: data.medical_reg_no || "",
  clinic: data.hospital_or_clinic_name || "",
  address: data.hospital_or_clinic_address || "",
  clinicPhone: data.hospital_or_clinic_phone || "",
  registrationCouncil: data.registration_council || "",
  bio: "",
  qualification: data.qualification || "",
});

const Profile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();

  const [profile, setProfile] = useState({
    fullName: "",
    email: "",
    phone: "",
    slmcNumber: "",
    clinic: "",
    address: "",
    clinicPhone: "",
    registrationCouncil: "",
    bio: "",
    qualification: "",
  });

  useEffect(() => {
    if (user) {
      setProfile(mapUserToProfile(user));
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const updateData: DoctorProfileUpdate = {
        name: profile.fullName,
        qualification: profile.qualification,
        medical_reg_no: profile.slmcNumber,
        registration_council: profile.registrationCouncil,
        hospital_or_clinic_name: profile.clinic,
        hospital_or_clinic_address: profile.address,
        hospital_or_clinic_phone: profile.clinicPhone,
        phone_number: profile.phone,
        new_email: profile.email !== user?.email ? profile.email : undefined,
      };

      await api.put("/doctor", updateData);

      toast({
        title: "Success",
        description: "Profile updated successfully!",
        variant: "default",
      });

      setIsEditing(false);
      await refreshUser();
    } catch (error: any) {
      console.error("Failed to update profile:", error);
      toast({
        title: "Error",
        description:
          error.response?.data?.error ||
          "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold bg-linear-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
            My Profile
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">
            Manage your professional information
          </p>
        </div>
        {isEditing ? (
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setIsEditing(false)}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button onClick={handleSave} className="gap-2" disabled={isSaving}>
              <Save className="w-4 h-4" />
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        ) : (
          <Button onClick={() => setIsEditing(true)} className="gap-2">
            <Edit2 className="w-4 h-4" />
            Edit Profile
          </Button>
        )}
      </div>

      {/* Single Unified Card */}
      <Card className=" shadow-lg hover:shadow-xl transition-all duration-300">
        <CardContent className="pt-6 pb-8">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative group">
              <div className="absolute inset-0 bg-linear-to-br from-primary/40 to-primary/10 rounded-full blur-xl group-hover:blur-2xl transition-all duration-300"></div>
              <Avatar className="relative w-24 h-24 sm:w-28 sm:h-28 border-4 border-primary/30 ">
                <AvatarImage src="/placeholder.svg" />
                <AvatarFallback className="text-2xl sm:text-3xl bg-gradient-primary text-primary-foreground font-bold">
                  {profile.fullName.split(" ").map((n) => n[0]).join("")}
                </AvatarFallback>
              </Avatar>
              {isEditing && (
                <Button
                  size="icon"
                  className="absolute bottom-0 right-0 rounded-full w-8 h-8 sm:w-9 sm:h-9 shadow-lg hover:scale-110 transition-transform"
                >
                  <Camera className="w-4 h-4" />
                </Button>
              )}
            </div>
            <div className="text-center sm:text-left flex-1">
              <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-1">
                {profile.fullName}
              </h2>
              <p className="text-xs sm:text-sm text-primary font-medium mb-3">
                {profile.qualification}
              </p>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 sm:gap-4 text-xs sm:text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5 px-2.5 py-1 bg-primary/5 rounded-lg hover:bg-primary/10 transition-colors">
                  <Award className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary" />
                  {profile.slmcNumber}
                </span>
                <span className="flex items-center gap-1.5 px-2.5 py-1 bg-primary/5 rounded-lg hover:bg-primary/10 transition-colors">
                  <Building className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary" />
                  {profile.clinic}
                </span>
              </div>
            </div>
          </div>
        </CardContent>

        <Separator className="bg-border/50" />

        {/* Personal Information Section */}
        <CardContent className="pt-6 pb-8">
          <div className="mb-6">
            <h3 className="text-base sm:text-lg font-semibold flex items-center gap-2">
              <div className="w-1 h-6 bg-primary rounded-full"></div>
              Personal Information
            </h3>
          </div>
          <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-xs sm:text-sm font-medium">
                Full Name
              </Label>
              {isEditing ? (
                <Input
                  id="fullName"
                  value={profile.fullName}
                  onChange={(e) =>
                    setProfile({ ...profile, fullName: e.target.value })
                  }
                  className="transition-all duration-200 focus:ring-2 focus:ring-primary/20"
                />
              ) : (
                <p className="text-sm sm:text-base text-foreground py-2.5 px-3 bg-muted/30 rounded-lg flex items-center gap-2">
                  <User className="w-4 h-4 text-primary shrink-0" />
                  {profile.fullName}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs sm:text-sm font-medium">
                Email Address
              </Label>
              {isEditing ? (
                <Input
                  id="email"
                  type="email"
                  value={profile.email}
                  onChange={(e) =>
                    setProfile({ ...profile, email: e.target.value })
                  }
                  className="transition-all duration-200 focus:ring-2 focus:ring-primary/20"
                />
              ) : (
                <p className="text-sm sm:text-base text-foreground py-2.5 px-3 bg-muted/30 rounded-lg flex items-center gap-2">
                  <Mail className="w-4 h-4 text-primary shrink-0" />
                  <span className="truncate">{profile.email}</span>
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone" className="text-xs sm:text-sm font-medium">
                Phone Number
              </Label>
              {isEditing ? (
                <Input
                  id="phone"
                  value={profile.phone}
                  onChange={(e) =>
                    setProfile({ ...profile, phone: e.target.value })
                  }
                  className="transition-all duration-200 focus:ring-2 focus:ring-primary/20"
                />
              ) : (
                <p className="text-sm sm:text-base text-foreground py-2.5 px-3 bg-muted/30 rounded-lg flex items-center gap-2">
                  <Phone className="w-4 h-4 text-primary shrink-0" />
                  {profile.phone}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="slmc" className="text-xs sm:text-sm font-medium">
                SLMC Registration Number
              </Label>
              {isEditing ? (
                <Input
                  id="slmc"
                  value={profile.slmcNumber}
                  onChange={(e) =>
                    setProfile({ ...profile, slmcNumber: e.target.value })
                  }
                  className="transition-all duration-200 focus:ring-2 focus:ring-primary/20"
                />
              ) : (
                <p className="text-sm sm:text-base text-foreground py-2.5 px-3 bg-muted/30 rounded-lg flex items-center gap-2">
                  <Award className="w-4 h-4 text-primary shrink-0" />
                  {profile.slmcNumber}
                </p>
              )}
            </div>
          </div>
        </CardContent>

        <Separator className="bg-border/50" />

        {/* Professional Information Section */}
        <CardContent className="pt-6 pb-6">
          <div className="mb-6">
            <h3 className="text-base sm:text-lg font-semibold flex items-center gap-2">
              <div className="w-1 h-6 bg-primary rounded-full"></div>
              Professional Information
            </h3>
          </div>
          <div className="space-y-4 sm:space-y-6">
            <div className="space-y-2">
              <Label
                htmlFor="qualifications"
                className="text-xs sm:text-sm font-medium"
              >
                Qualifications
              </Label>
              {isEditing ? (
                <Input
                  id="qualification"
                  value={profile.qualification}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      qualification: e.target.value,
                    })
                  }
                  className="transition-all duration-200 focus:ring-2 focus:ring-primary/20"
                />
              ) : (
                <p className="text-sm sm:text-base text-foreground py-2.5 px-3 bg-muted/30 rounded-lg flex items-center gap-2">
                  <Award className="w-4 h-4 text-primary shrink-0" />
                  {profile.qualification}
                </p>
              )}
            </div>
            <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
              <div className="space-y-2">
                <Label
                  htmlFor="clinic"
                  className="text-xs sm:text-sm font-medium"
                >
                  Clinic/Hospital
                </Label>
                {isEditing ? (
                  <Input
                    id="clinic"
                    value={profile.clinic}
                    onChange={(e) =>
                      setProfile({ ...profile, clinic: e.target.value })
                    }
                    className="transition-all duration-200 focus:ring-2 focus:ring-primary/20"
                  />
                ) : (
                  <p className="text-sm sm:text-base text-foreground py-2.5 px-3 bg-muted/30 rounded-lg flex items-center gap-2">
                    <Building className="w-4 h-4 text-primary shrink-0" />
                    <span className="truncate">{profile.clinic}</span>
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label
                  htmlFor="address"
                  className="text-xs sm:text-sm font-medium"
                >
                  Clinic Address
                </Label>
                {isEditing ? (
                  <Input
                    id="address"
                    value={profile.address}
                    onChange={(e) =>
                      setProfile({ ...profile, address: e.target.value })
                    }
                    className="transition-all duration-200 focus:ring-2 focus:ring-primary/20"
                  />
                ) : (
                  <p className="text-sm sm:text-base text-foreground py-2.5 px-3 bg-muted/30 rounded-lg flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-primary shrink-0" />
                    <span className="truncate">{profile.address}</span>
                  </p>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
};

export default Profile;
