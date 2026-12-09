import { PROJECT_PREVIEWS } from "./project-previews";
import { placeNewProjects } from "./project-order";
import { arrangeProjectGrid } from "./project-arrangement";
import featuredOrder from "./featured-order.json";

export const PROJECTS = arrangeProjectGrid(placeNewProjects(PROJECT_PREVIEWS.filter(project => project.media), featuredOrder.order), 1);
