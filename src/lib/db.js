import { supabase } from "./supabase";

// ─── 專案 ────────────────────────────────────
export const db = {
  // 取得使用者所有專案
  async listProjects() {
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data || [];
  },

  async createProject(name, description = "") {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const { data, error } = await supabase
      .from("projects")
      .insert({ name, description, owner_id: user.id })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async updateProject(id, patch) {
    const { data, error } = await supabase
      .from("projects")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async deleteProject(id) {
    const { error } = await supabase.from("projects").delete().eq("id", id);
    if (error) throw error;
  },

  // ─── 成員 ────────────────────────────────────
  async listMembers(projectId) {
    const { data, error } = await supabase
      .from("project_members")
      .select("*")
      .eq("project_id", projectId);
    if (error) throw error;
    return data || [];
  },

  // ─── 邀請 ────────────────────────────────────
  async createInvitation(projectId, email, role = "editor") {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const { data, error } = await supabase
      .from("invitations")
      .insert({
        project_id: projectId,
        email: email.toLowerCase().trim(),
        role,
        invited_by: user.id,
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async listInvitations(projectId) {
    const { data, error } = await supabase
      .from("invitations")
      .select("*")
      .eq("project_id", projectId)
      .eq("accepted", false);
    if (error) throw error;
    return data || [];
  },

  async listMyPendingInvitations() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return [];
    const { data, error } = await supabase
      .from("invitations")
      .select("*, projects(name, description)")
      .eq("email", user.email.toLowerCase())
      .eq("accepted", false);
    if (error) throw error;
    return data || [];
  },

  async acceptInvitation(invitationId) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    // 1. 取得邀請
    const { data: inv, error: e1 } = await supabase
      .from("invitations")
      .select("*")
      .eq("id", invitationId)
      .single();
    if (e1) throw e1;
    // 2. 加入為成員
    const { error: e2 } = await supabase
      .from("project_members")
      .insert({ project_id: inv.project_id, user_id: user.id, role: inv.role });
    if (e2) throw e2;
    // 3. 標記邀請已接受
    const { error: e3 } = await supabase
      .from("invitations")
      .update({ accepted: true })
      .eq("id", invitationId);
    if (e3) throw e3;
    return inv;
  },

  async deleteInvitation(id) {
    const { error } = await supabase
      .from("invitations")
      .delete()
      .eq("id", id);
    if (error) throw error;
  },

  // ─── 會議 ────────────────────────────────────
  async listMeetings(projectId) {
    const { data, error } = await supabase
      .from("meetings")
      .select("*")
      .eq("project_id", projectId)
      .order("meeting_date", { ascending: false });
    if (error) throw error;
    return data || [];
  },

  async createMeeting(projectId, meeting) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const { data, error } = await supabase
      .from("meetings")
      .insert({
        project_id: projectId,
        title: meeting.title,
        meeting_date: meeting.date,
        attendees: meeting.attendees || "",
        notes: "",
        summary: "",
        created_by: user.id,
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async updateMeeting(id, patch) {
    const dbPatch = { ...patch, updated_at: new Date().toISOString() };
    if (patch.date !== undefined) {
      dbPatch.meeting_date = patch.date;
      delete dbPatch.date;
    }
    const { data, error } = await supabase
      .from("meetings")
      .update(dbPatch)
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async deleteMeeting(id) {
    const { error } = await supabase.from("meetings").delete().eq("id", id);
    if (error) throw error;
  },

  // ─── 圖片 ────────────────────────────────────
  async listImages(projectId) {
    const { data, error } = await supabase
      .from("images")
      .select("*")
      .eq("project_id", projectId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data || [];
  },

  async uploadImage(projectId, file) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const ext = file.name.split(".").pop();
    const fileName = `${projectId}/${uid()}.${ext}`;
    const { error: upErr } = await supabase.storage
      .from("images")
      .upload(fileName, file);
    if (upErr) throw upErr;
    const {
      data: { publicUrl },
    } = supabase.storage.from("images").getPublicUrl(fileName);
    return publicUrl;
  },

  async createImage(projectId, { src, caption = "", tags = [] }) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const { data, error } = await supabase
      .from("images")
      .insert({
        project_id: projectId,
        src,
        caption,
        tags,
        created_by: user.id,
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async updateImage(id, patch) {
    const { data, error } = await supabase
      .from("images")
      .update(patch)
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async deleteImage(id) {
    const { error } = await supabase.from("images").delete().eq("id", id);
    if (error) throw error;
  },

  // ─── 預算 ────────────────────────────────────
  async listBudgetItems(projectId) {
    const { data, error } = await supabase
      .from("budget_items")
      .select("*")
      .eq("project_id", projectId)
      .order("item_date", { ascending: false });
    if (error) throw error;
    return data || [];
  },

  async createBudgetItem(projectId, item) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const { data, error } = await supabase
      .from("budget_items")
      .insert({
        project_id: projectId,
        category: item.category,
        description: item.description,
        vendor: item.vendor || "",
        amount: Number(item.amount),
        item_date: item.date,
        created_by: user.id,
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async deleteBudgetItem(id) {
    const { error } = await supabase
      .from("budget_items")
      .delete()
      .eq("id", id);
    if (error) throw error;
  },

  // ─── 概念 ────────────────────────────────────
  async listIdeas(projectId) {
    const { data, error } = await supabase
      .from("ideas")
      .select("*")
      .eq("project_id", projectId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data || [];
  },

  async createIdea(projectId, idea) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const { data, error } = await supabase
      .from("ideas")
      .insert({
        project_id: projectId,
        title: idea.title,
        description: idea.description || "",
        tags: idea.tags || [],
        status: idea.status || "發想中",
        created_by: user.id,
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async updateIdea(id, patch) {
    const { data, error } = await supabase
      .from("ideas")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async deleteIdea(id) {
    const { error } = await supabase.from("ideas").delete().eq("id", id);
    if (error) throw error;
  },

  // ─── 即時訂閱 ────────────────────────────────────
  subscribeToProject(projectId, onChange) {
    const channel = supabase
      .channel(`project-${projectId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          filter: `project_id=eq.${projectId}`,
        },
        (payload) => onChange(payload)
      )
      .subscribe();
    return () => supabase.removeChannel(channel);
  },
};

function uid() {
  return Math.random().toString(36).slice(2, 10);
}
