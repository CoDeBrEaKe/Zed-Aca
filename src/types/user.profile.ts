export interface UserProfile {
  username: string;
  bio: string;
  country: string;
  social: {
    website: string;
    github: string;
    linkedin: string;
    twitter: string;
    instagram: string;
    youtube: string;
  };
  avatar: string;
}
