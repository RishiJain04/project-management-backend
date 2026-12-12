import { Router } from "express";
import {
  getNotes,
  createNote,
  getNoteDetailsById,
  deleteNote,
  updateNote,
} from "../controllers/note.controllers.js";
import {
  createNoteValidator,
  getNotesValidator,
  getNoteByIdValidator,
  updateNoteValidator,
  deleteNoteValidator,
  updateTaskValidator,
} from "../validators/index.js";
import { validate } from "../middlewares/validator.middleware.js";
import {
  verifyJWT,
  validateProjectPermission,
} from "../middlewares/auth.middleware.js";
import { AvailableUserRole, UserRolesEnum } from "../utils/constants.js";

const router = Router();
router.use(verifyJWT);

router
  .route("/:projectId")
  .get(
    validateProjectPermission(AvailableUserRole),
    getNotesValidator(),
    validate,
    getNotes,
  )
  .post(
    validateProjectPermission([UserRolesEnum.ADMIN]),
    createNoteValidator(),
    validate,
    createNote,
  );

router
  .route("/:projectId/n/:noteId")
  .get(
    validateProjectPermission(AvailableUserRole),
    getNoteByIdValidator(),
    validate,
    getNoteDetailsById,
  )
  .put(
    validateProjectPermission([UserRolesEnum.ADMIN]),
    updateNoteValidator(),
    validate,
    updateNote,
  )
  .delete(
    validateProjectPermission([UserRolesEnum.ADMIN]),
    deleteNoteValidator(),
    validate,
    deleteNote,
  );

export default router;
