const express = require("express");
const cors = require("cors");
const supabase = require("./supabase");

function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  // ===========================
  // PRINTERS
  // ===========================

  async function readPrinters() {
    const { data, error } = await supabase
      .from("printers")
      .select("*")
      .order("id", { ascending: true });

    if (error) throw error;
    return data || [];
  }

  async function createPrinter(record) {
    const { data, error } = await supabase
      .from("printers")
      .insert([record])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async function updatePrinter(id, record) {
    const { data, error } = await supabase
      .from("printers")
      .update(record)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async function deletePrinter(id) {
    const { error } = await supabase
      .from("printers")
      .delete()
      .eq("id", id);

    if (error) throw error;
    return true;
  }

  // ===========================
  // INK RECORDS
  // ===========================

  async function readInkRecords() {
    const { data, error } = await supabase
      .from("ink_records")
      .select("*")
      .order("id", { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async function createInkRecord(record) {
    const { data, error } = await supabase
      .from("ink_records")
      .insert([record])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async function updateInkRecord(id, record) {
    const { data, error } = await supabase
      .from("ink_records")
      .update(record)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async function deleteInkRecord(id) {
    const { error } = await supabase
      .from("ink_records")
      .delete()
      .eq("id", id);

    if (error) throw error;
    return true;
  }

  function normalizeInkSoLuong(raw) {
    if (raw === "" || raw === undefined || raw === null) return 1;
    const n =
      typeof raw === "number"
        ? raw
        : parseInt(String(raw).trim(), 10);

    if (!Number.isFinite(n) || n < 1) return 1;
    return Math.floor(n);
  }
  function validatePrinter(body) {
    const {
      ma_may,
      loai_may,
      van_phong_xi_nghiep,
      ngay_bao_tri,
      trang_thai
    } = body;
  
    if (!ma_may || !String(ma_may).trim())
      return "Thiếu mã máy";
  
    if (!loai_may || !String(loai_may).trim())
      return "Thiếu loại máy";
  
    if (
      !van_phong_xi_nghiep ||
      !String(van_phong_xi_nghiep).trim()
    )
      return "Thiếu văn phòng/xí nghiệp";
  
    if (!ngay_bao_tri)
      return "Thiếu ngày bảo trì";
  
    if (!trang_thai || !String(trang_thai).trim())
      return "Thiếu trạng thái";
  
    return null;
  }
  
  function validateInkRecord(body) {
    const {
      van_phong_xi_nghiep,
      thoi_gian_thay,
      thoi_gian_nhan_muc_moi
    } = body;
  
    if (
      !van_phong_xi_nghiep ||
      !String(van_phong_xi_nghiep).trim()
    )
      return "Thiếu văn phòng/xí nghiệp";
  
    if (!thoi_gian_thay)
      return "Thiếu thời gian thay mực";
  
    if (!thoi_gian_nhan_muc_moi)
      return "Thiếu thời gian nhận mực mới";
  
    if (normalizeInkSoLuong(body.so_luong) < 1)
      return "Số lượng không hợp lệ";
  
    return null;
  }
  
  //
  // PRINTER API
  //
  
  app.get("/api/printers", async (req, res) => {
    try {
  
      const list = await readPrinters();
  
      res.json(list);
  
    } catch (err) {
  
      console.error(err);
  
      res.status(500).json({
        error: err.message
      });
  
    }
  });
  
  app.post("/api/printers", async (req, res) => {
  
    const err = validatePrinter(req.body);
  
    if (err)
      return res.status(400).json({ error: err });
  
    try {
  
      const printer = {
        ma_may: req.body.ma_may.trim(),
        loai_may: req.body.loai_may.trim(),
        van_phong_xi_nghiep:
          req.body.van_phong_xi_nghiep.trim(),
        ip: req.body.ip || "",
        ngay_bao_tri: req.body.ngay_bao_tri,
        trang_thai: req.body.trang_thai
      };
  
      const row = await createPrinter(printer);
  
      res.status(201).json(row);
  
    } catch (err) {
  
      console.error(err);
  
      res.status(500).json({
        error: err.message
      });
  
    }
  
  });
  app.put("/api/printers/:id", async (req, res) => {

    const err = validatePrinter(req.body);
  
    if (err) {
      return res.status(400).json({
        error: err
      });
    }
  
    const id = Number(req.params.id);
  
    if (Number.isNaN(id)) {
      return res.status(400).json({
        error: "ID không hợp lệ"
      });
    }
  
    try {
  
      const printer = {
        ma_may: req.body.ma_may.trim(),
        loai_may: req.body.loai_may.trim(),
        van_phong_xi_nghiep:
          req.body.van_phong_xi_nghiep.trim(),
        ip: req.body.ip || "",
        ngay_bao_tri: req.body.ngay_bao_tri,
        trang_thai: req.body.trang_thai
      };
  
      const row = await updatePrinter(id, printer);
  
      res.json(row);
  
    } catch (err) {
  
      console.error(err);
  
      res.status(500).json({
        error: err.message
      });
  
    }
  
  });
  
  
  app.delete("/api/printers/:id", async (req, res) => {
  
    const id = Number(req.params.id);
  
    if (Number.isNaN(id)) {
      return res.status(400).json({
        error: "ID không hợp lệ"
      });
    }
  
    try {
  
      await deletePrinter(id);
  
      res.status(204).end();
  
    } catch (err) {
  
      console.error(err);
  
      res.status(500).json({
        error: err.message
      });
  
    }
  
  });
  //
// ============================
// INK RECORDS API
// ============================
//

app.get("/api/ink-records", async (req, res) => {

  try {

    const list = await readInkRecords();

    res.json(list);

  } catch (err) {

    console.error(err);

    res.status(500).json({
      error: err.message
    });

  }

});


app.post("/api/ink-records", async (req, res) => {

  const err = validateInkRecord(req.body);

  if (err) {
    return res.status(400).json({
      error: err
    });
  }

  try {

    const row = await createInkRecord({

      van_phong_xi_nghiep:
        req.body.van_phong_xi_nghiep,

      thoi_gian_thay:
        req.body.thoi_gian_thay,

      thoi_gian_nhan_muc:
        req.body.thoi_gian_nhan_muc_moi,

      so_luong:
        normalizeInkSoLuong(req.body.so_luong)

    });

    res.status(201).json(row);

  } catch (err) {

    console.error(err);

    res.status(500).json({
      error: err.message
    });

  }

});


app.put("/api/ink-records/:id", async (req, res) => {

  const err = validateInkRecord(req.body);

  if (err) {
    return res.status(400).json({
      error: err
    });
  }

  const id = Number(req.params.id);

  if (Number.isNaN(id)) {
    return res.status(400).json({
      error: "ID không hợp lệ"
    });
  }

  try {

    const row = await updateInkRecord(id, {

      van_phong_xi_nghiep:
        req.body.van_phong_xi_nghiep,

      thoi_gian_thay:
        req.body.thoi_gian_thay,

      thoi_gian_nhan_muc:
        req.body.thoi_gian_nhan_muc_moi,

      so_luong:
        normalizeInkSoLuong(req.body.so_luong)

    });

    res.json(row);

  } catch (err) {

    console.error(err);

    res.status(500).json({
      error: err.message
    });

  }

});


app.delete("/api/ink-records/:id", async (req, res) => {

  const id = Number(req.params.id);

  if (Number.isNaN(id)) {
    return res.status(400).json({
      error: "ID không hợp lệ"
    });
  }

  try {

    await deleteInkRecord(id);

    res.status(204).end();

  } catch (err) {

    console.error(err);

    res.status(500).json({
      error: err.message
    });

  }

});


return app;

}

module.exports = createApp;