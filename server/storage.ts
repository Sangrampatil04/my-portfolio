import { db } from "./db";
import {
  projects,
  skills,
  certificates,
  messages,
  type InsertMessage,
  type Message,
  type Project,
  type Skill,
  type Certificate
} from "@shared/schema";

export interface IStorage {
  getProjects(): Promise<Project[]>;
  getSkills(): Promise<Skill[]>;
  getCertificates(): Promise<Certificate[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  seedData(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getProjects(): Promise<Project[]> {
    return await db!.select().from(projects);
  }

  async getSkills(): Promise<Skill[]> {
    return await db!.select().from(skills);
  }

  async getCertificates(): Promise<Certificate[]> {
    return await db!.select().from(certificates);
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const [message] = await db!.insert(messages).values(insertMessage).returning();
    return message;
  }

  async seedData(): Promise<void> {
    const existingProjects = await this.getProjects();
    if (existingProjects.length === 0) {
      await db!.insert(projects).values([
        {
          title: "Medical Shop Management",
          description: "A comprehensive management system for medical shops to track inventory, sales, and billing.",
          technologies: ["Python", "SQL", "Tkinter"],
          link: "#"
        },
        {
          title: "Task Manager",
          description: "A productivity application for managing daily tasks and schedules.",
          technologies: ["React", "Node.js", "PostgreSQL"],
          link: "#"
        }
      ]);
    }

    const existingSkills = await this.getSkills();
    if (existingSkills.length === 0) {
      await db!.insert(skills).values([
        {
          category: "Full Stack Python Developer",
          items: ["Python", "HTML", "CSS", "SQL", "React JS", "Basic ML"]
        },
        {
          category: "Data Analysis",
          items: ["Tableau", "Excel", "Power BI", "SQL", "Python", "basic ML"]
        },
        {
          category: "Cyber Security",
          items: ["Kali Linux", "Wireshark", "Burp Suite", "Nmap"]
        }
      ]);
    }

    const existingCerts = await this.getCertificates();
    if (existingCerts.length === 0) {
      await db!.insert(certificates).values([
        { title: "Certificate 1", imageUrl: "/assets/certificates/cert1.png" },
        { title: "Certificate 2", imageUrl: "/assets/certificates/cert2.png" },
        { title: "Certificate 3", imageUrl: "/assets/certificates/cert3.png" },
        { title: "Certificate 4", imageUrl: "/assets/certificates/cert4.png" },
      ]);
    }
  }
}

export class MemStorage implements IStorage {
  private projects: Project[] = [];
  private skills: Skill[] = [];
  private certificates: Certificate[] = [];
  private messages: Message[] = [];
  private currentId = 1;

  async getProjects(): Promise<Project[]> {
    return this.projects;
  }

  async getSkills(): Promise<Skill[]> {
    return this.skills;
  }

  async getCertificates(): Promise<Certificate[]> {
    return this.certificates;
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const message: Message = { ...insertMessage, id: this.currentId++ };
    this.messages.push(message);
    return message;
  }

  async seedData(): Promise<void> {
    this.projects = [
      {
        id: this.currentId++,
        title: "Medical Shop Management",
        description: "A comprehensive management system for medical shops to track inventory, sales, and billing.",
        technologies: ["Python", "SQL", "Tkinter"],
        link: "#"
      },
      {
        id: this.currentId++,
        title: "Task Manager",
        description: "A productivity application for managing daily tasks and schedules.",
        technologies: ["React", "Node.js", "PostgreSQL"],
        link: "#"
      }
    ];

    this.skills = [
      {
        id: this.currentId++,
        category: "Full Stack Python Developer",
        items: ["Python", "HTML", "CSS", "SQL", "React JS", "Basic ML"]
      },
      {
        id: this.currentId++,
        category: "Data Analysis",
        items: ["Tableau", "Excel", "Power BI", "SQL", "Python", "basic ML"]
      },
      {
        id: this.currentId++,
        category: "Cyber Security",
        items: ["Kali Linux", "Wireshark", "Burp Suite", "Nmap"]
      }
    ];

    this.certificates = [
      { id: this.currentId++, title: "Certificate 1", imageUrl: "/assets/certificates/cert1.png" },
      { id: this.currentId++, title: "Certificate 2", imageUrl: "/assets/certificates/cert2.png" },
      { id: this.currentId++, title: "Certificate 3", imageUrl: "/assets/certificates/cert3.png" },
      { id: this.currentId++, title: "Certificate 4", imageUrl: "/assets/certificates/cert4.png" },
    ];
  }
}

export const storage = db ? new DatabaseStorage() : new MemStorage();
