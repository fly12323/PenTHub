export namespace main {
	
	export class Settings {
	    tool_dir: string;
	    wsl_distro: string;
	    theme: string;
	
	    static createFrom(source: any = {}) {
	        return new Settings(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.tool_dir = source["tool_dir"];
	        this.wsl_distro = source["wsl_distro"];
	        this.theme = source["theme"];
	    }
	}
	export class Tool {
	    id: string;
	    name: string;
	    type: string;
	    path?: string;
	    command?: string;
	    url?: string;
	    category: string;
	    tags: string[];
	    notes: string;
	
	    static createFrom(source: any = {}) {
	        return new Tool(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.name = source["name"];
	        this.type = source["type"];
	        this.path = source["path"];
	        this.command = source["command"];
	        this.url = source["url"];
	        this.category = source["category"];
	        this.tags = source["tags"];
	        this.notes = source["notes"];
	    }
	}

}

