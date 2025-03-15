const Folder = require("../models/folderModel");
const bcrypt = require("bcrypt");
const { USERS, BCRYPT_SALT } = require("../utils/constants");
const passwordGenerator = require("generate-password");
const { routeErrors, documentExists, generateRandomColor } = require("../helpers/helper");
const { newFilePaths, deleteFiles } = require("../utils/filehandler");



const getFolders = async (req, res) => {
    const page = req.query.page ? Number(req.query.page) - 1 : 0;
    const keyword = req.query.keyword || "";
    const company = req.query.company || "";
    const status = req.query?.status || "";
    const dataPerPage = req.query.dataPerPage ? Number(req.query.dataPerPage) : 10;
  
    try {
  
      const filters = {};  
      if (company) {
        filters.company = { $regex: company, $options: "i" };
      }  
      if (status) {
        filters.status = { $regex: status, $options: "i" };
      }  
      if (keyword) {
        filters.$or = [
          { title: { $regex: keyword, $options: "i" } },
          { description: { $regex: keyword, $options: "i" } },
          { status: { $regex: keyword, $options: "i" } },
          { permission: { $regex: keyword, $options: "i" } }
        ];
      }
    
      const numFolders = await Folder.countDocuments(filters);
  
      const folders = await Folder.find(filters)
        // .populate("company")
        .populate("users")
        .skip(page * dataPerPage)
        .limit(dataPerPage)
        .sort({ createdAt: -1 });
  
      res.send({ folders, numFolders });
    } catch (error) {
      routeErrors(res, error, "Unable to get folders!");
    }
  };
  
const addFolder = async (req, res) => {
    try {
        const randomColor = generateRandomColor();

        const newFolder = new Folder({
          ...req.body,
          color: randomColor, 
        });
        
        await newFolder.save();
        res.status(201).send(newFolder);
    } catch (error) {
        routeErrors(res, error, "Unable to add folder!");
    }
};

const getFolder = async (req, res) => {
    try {
        const folder = await Folder.findById(req.params.id);
        if (!folder) {
            return res.status(404).send({ message: "Folder not found!" });
        }
        res.send(folder);
    } catch (error) {
        routeErrors(res, error, "Unable to get folder!");
    }
};

const updateFolder = async (req, res) => {
    try {
        const folder = await Folder.findByIdAndUpdate(req.body.id, req.body, { new: true });
        if (!folder) {
            return res.status(404).send({ message: "Folder not found!" });
        }
        res.send(folder);
    } catch (error) {
        routeErrors(res, error, "Unable to update folder!");
    }
};

const deleteFolder = async (req, res) => {
    try {
        const folder = await Folder.findByIdAndDelete(req.body.id);
        if (!folder) {
            return res.status(404).send({ message: "Folder not found!" });
        }
        res.send({ message: "Folder deleted successfully!" });
    } catch (error) {
        routeErrors(res, error, "Unable to delete folder!");
    }
};

module.exports = {
    getFolders,
    addFolder,
    getFolder,
    updateFolder,
    deleteFolder
  };