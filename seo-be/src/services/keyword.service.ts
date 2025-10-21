import { Router } from "express";
import {
  addKeywordInstruction,
  deleteKeyword,
  generateNewKeywords,
  getDeletedKeywords,
  getKeywords,
  keywordGenerator,
  missingKeywordGenerator,
  uploadKeywordPlan,
} from "../controllers/keyword.controller";

const KeywordRouter: Router = Router();

KeywordRouter.post("/generate-keywords", keywordGenerator);
KeywordRouter.post("/upload-keyword", uploadKeywordPlan);
KeywordRouter.post("/get-keywords", getKeywords);
KeywordRouter.post("/generate-new-keywords", generateNewKeywords);
KeywordRouter.post("/delete-keyword", deleteKeyword);
KeywordRouter.post("/get-deleted-keywords", getDeletedKeywords);
KeywordRouter.post("/generate-missing-keyword", missingKeywordGenerator);
KeywordRouter.post("/add-keyword-instruction", addKeywordInstruction);

export default KeywordRouter;
