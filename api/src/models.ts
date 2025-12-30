export interface Photo {
  id: string;
  creatorId: string;
  blobUrl: string;
  title: string;
  caption: string;
  location: string;
  peoplePresent: string[];
  createdAt: string;
  tags?: string[];
  ratingAvg?: number;
  ratingCount?: number;
}

export interface Comment {
  id: string;
  photoId: string;
  userId: string;
  text: string;
  createdAt: string;
}

export interface Rating {
  id: string;
  photoId: string;
  userId: string;
  stars: number;
  createdAt: string;
}
