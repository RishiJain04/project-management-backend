import { body, param } from "express-validator";
import { AvailableUserRole } from "../utils/constants.js";
import { ProjectMember } from "../models/projectmember.models.js";
import { AvailableTaskStatuses } from "../utils/constants.js";

const isProjectMember = async (userId, projectId) => {
  const member = await ProjectMember.findOne({
    user: userId,
    project: projectId,
  });

  if (!member) {
    throw new Error("User is not a member of this project");
  }

  return true;
};

const userRegisterValidator = () => {
  return [
    body("email")
      .trim()
      .notEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Email is invalid"),
    body("username")
      .trim()
      .notEmpty()
      .withMessage("Username is required")
      .isLowercase()
      .withMessage("Username must be in lower case")
      .isLength({ min: 3 })
      .withMessage("Username must be at least 3 characters long"),
    body("password").trim().notEmpty().withMessage("Password is required"),
    body("fullName").optional().trim(),
  ];
};

const userLoginValidator = () => {
  return [
    body("email").optional().isEmail().withMessage("Email is invalid"),
    body("password").notEmpty().withMessage("Password is required"),
  ];
};

const userChangeCurrentPasswordValidator = () => {
  return [
    body("oldPassword").notEmpty().withMessage("Old password is required"),
    body("newPassword").notEmpty().withMessage("New password is required"),
  ];
};

const userForgotPasswordValidator = () => {
  return [
    body("email")
      .notEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Email is invalid"),
  ];
};

const userResetForgotPasswordValidator = () => {
  return [
    body("newPassword")
      .notEmpty()
      .withMessage("Password is required")
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characters"),
  ];
};

const createProjectValidator = () => {
  return [
    body("name").notEmpty().withMessage("Name is required"),
    body("description").optional(),
  ];
};

const addMemberToProjectValidator = () => {
  return [
    body("email")
      .trim()
      .notEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Email is invalid"),
    body("role")
      .notEmpty()
      .withMessage("Role is required")
      .isIn(AvailableUserRole)
      .withMessage("Role is invalid"),
  ];
};

const createTaskValidator = () => {
  return [
    body("title").trim().notEmpty().withMessage("Title is required"),
    body("description").optional(),
    body("assignedTo")
      .optional()
      .isMongoId()
      .withMessage("Invalid assigned user ID")
      .bail()
      .custom(async (assignedTo, { req }) => {
        const { projectId } = req.params;

        const isMember = await ProjectMember.findOne({
          user: assignedTo,
          project: projectId,
        });

        if (!isMember) {
          throw new Error("Assigned user is not a member of this project");
        }

        return true;
      }),
    body("status")
      .optional()
      .isIn(AvailableTaskStatuses)
      .withMessage("Invalid task status"),
    param("projectId").isMongoId().withMessage("Invalid project ID"),
  ];
};

const getTasksValidator = () => [
  param("projectId").isMongoId().withMessage("Invalid project ID"),
];

const getTaskByIdValidator = () => [
  param("taskId").isMongoId().withMessage("Invalid task ID"),
];

const deleteTaskValidator = () => [
  param("projectId").isMongoId().withMessage("Invalid project ID"),

  param("taskId").isMongoId().withMessage("Invalid task ID"),
];

const updateTaskValidator = () => [
  param("projectId").isMongoId().withMessage("Invalid project ID"),

  param("taskId").isMongoId().withMessage("Invalid task ID"),

  body("newTitle")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Title cannot be empty"),

  body("newDescription")
    .optional()
    .isString()
    .withMessage("Description must be a string"),

  body("newAssignedTo")
    .optional()
    .isMongoId()
    .withMessage("Invalid assigned user ID")
    .bail()
    .custom((userId, { req }) => isProjectMember(userId, req.params.projectId)),

  body("newStatus")
    .optional()
    .isIn(["TODO", "IN_PROGRESS", "DONE"])
    .withMessage("Invalid task status"),

  body().custom((_, { req }) => {
    const fields = ["newTitle", "newDescription", "newAssignedTo", "newStatus"];

    const hasUpdate = fields.some((field) => req.body[field] !== undefined);

    if (!hasUpdate) {
      throw new Error("At least one field is required for update");
    }

    return true;
  }),
];

const createSubTaskValidator = () => [
  param("taskId").isMongoId().withMessage("Invalid task ID"),

  body("title").trim().notEmpty().withMessage("Subtask title is required"),
];

const updateSubTaskValidator = () => [
  param("subTaskId").isMongoId().withMessage("Invalid subtask ID"),

  body("newTitle")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Subtask title cannot be empty"),

  body("isCompleted")
    .optional()
    .isBoolean()
    .withMessage("isCompleted must be a boolean"),

  body().custom((_, { req }) => {
    const hasUpdate =
      req.body.newTitle !== undefined || req.body.isCompleted !== undefined;

    if (!hasUpdate) {
      throw new Error("At least one field is required for update");
    }

    return true;
  }),
];

const deleteSubTaskValidator = () => [
  param("subTaskId").isMongoId().withMessage("Invalid subtask ID"),
];

const createNoteValidator = () => [
  param("projectId").isMongoId().withMessage("Invalid project ID"),
  body("content")
    .isString()
    .withMessage("Content should be string")
    .trim()
    .notEmpty()
    .withMessage("Content is required"),
];

const getNotesValidator = () => [
  param("projectId").isMongoId().withMessage("Invalid project ID"),
];

const getNoteByIdValidator = () => [
  param("projectId").isMongoId().withMessage("Invalid project ID"),
  param("noteId").isMongoId().withMessage("Invalid note ID"),
];

const deleteNoteValidator = () => [
  param("projectId").isMongoId().withMessage("Invalid project ID"),
  param("noteId").isMongoId().withMessage("Invalid note ID"),
];

const updateNoteValidator = () => [
  param("projectId").isMongoId().withMessage("Invalid project ID"),
  param("noteId").isMongoId().withMessage("Invalid note ID"),
  body("newContent")
    .isString()
    .withMessage("New Content should be string")
    .trim()
    .notEmpty()
    .withMessage("New Content is required"),
];

export {
  userRegisterValidator,
  userLoginValidator,
  userChangeCurrentPasswordValidator,
  userForgotPasswordValidator,
  userResetForgotPasswordValidator,
  createProjectValidator,
  addMemberToProjectValidator,
  createTaskValidator,
  getTasksValidator,
  getTaskByIdValidator,
  deleteTaskValidator,
  updateTaskValidator,
  createSubTaskValidator,
  updateSubTaskValidator,
  deleteSubTaskValidator,
  createNoteValidator,
  getNotesValidator,
  getNoteByIdValidator,
  updateNoteValidator,
  deleteNoteValidator,
};
