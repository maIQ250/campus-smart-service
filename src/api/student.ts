import { CampusApiClient } from './client';
import { StudentSessionManager } from './session';

export const studentClient = new CampusApiClient();
export const studentSession = new StudentSessionManager(studentClient);
