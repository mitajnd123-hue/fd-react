"use client";

import { memo, useState } from "react";
import type { JSX } from "react";
import Card from "../../ui-element/Card";

function PostPollPraiseList() {
	const tabs = ['Post', 'Poll', 'Praise'] as const;
	const [selectedTab, setSelectedTab] = useState<typeof tabs[number]>('Post');
	const tabContent: Record<typeof tabs[number], JSX.Element> = {
		Post: (
			<div className="postPollContentSurface">
				<div className="p-3 rounded shadow-sm">
					<div className="d-flex align-items-center mb-2">
						<div className="me-2">
							<i className="pli-pen fs-4 text-primary"></i>
						</div>
						<div>
							<span className="fw-medium">Post</span>
							<span className="text-muted small ms-2">2 min ago</span>
						</div>
					</div>
					<div className="mb-2">This is a sample post content. You can write updates, share news, or mention your peers here.</div>
					<div className="d-flex gap-3">
						<button className="btn btn-sm btn-outline-primary">Like</button>
						<button className="btn btn-sm btn-outline-secondary">Comment</button>
					</div>
				</div>
			</div>
		),
		Poll: (
			<div className="postPollContentSurface">
				<div className="mb-4 p-3 rounded shadow-sm">
					<div className="d-flex align-items-center mb-2">
						<div className="me-2">
							<i className="pli-bar-chart fs-4 text-info"></i>
						</div>
						<div>
							<span className="fw-medium">Poll</span>
							<span className="text-muted small ms-2">10 min ago</span>
						</div>
					</div>
					<div className="mb-2">Which event should we organize next month?</div>
					<div className="mb-2">
						<div className="progress mb-1 postPollProgress">
							<div className="progress-bar bg-primary postPollProgressPrimary"></div>
						</div>
						<small>Team Outing (60%)</small>
					</div>
					<div className="mb-2">
						<div className="progress mb-1 postPollProgress">
							<div className="progress-bar bg-success postPollProgressSuccess"></div>
						</div>
						<small>Workshop (40%)</small>
					</div>
					<div className="d-flex gap-3">
						<button className="btn btn-sm btn-outline-primary">Vote</button>
						<button className="btn btn-sm btn-outline-secondary">Comment</button>
					</div>
				</div>
			</div>
		),
		Praise: (
			<div className="postPollContentSurface">
				<div className="p-3 rounded shadow-sm">
					<div className="d-flex align-items-center mb-2">
						<div className="me-2">
							<i className="pli-trophy fs-4 text-warning"></i>
						</div>
						<div>
							<span className="fw-medium">Praise</span>
							<span className="text-muted small ms-2">30 min ago</span>
						</div>
					</div>
					<div className="mb-2">Congratulations <span className="fw-bold text-success">Amit Sharma</span> for achieving the Employee of the Month award!</div>
					<div className="d-flex gap-3">
						<button className="btn btn-sm btn-outline-primary">Applaud</button>
						<button className="btn btn-sm btn-outline-secondary">Comment</button>
					</div>
				</div>
			</div>
		),
	};

	return (
		<div className="col-lg-8 col-md-6 d-flex flex-column h-100">
			<Card className="shadow-sm border-0 d-flex flex-column">
				<div className="d-flex flex-column p-4 postPollContentWrapper">
					<h5 className="fw-bold mb-3">Latest Post / Poll / Praise</h5>
					{/* Tabs */}
					<div className="mb-3 border-bottom d-flex gap-3">
						{tabs.map((tab) => (
							<button
								key={tab}
								className={`btn btn-link px-3 py-2 fw-medium text-decoration-none rounded-0 ${selectedTab === tab ? 'border-bottom text-primary' : 'text-muted'}`}
								onClick={() => setSelectedTab(tab)}
							>
								{tab}
							</button>
						))}
					</div>
					{/* Tab Content */}
					{tabContent[selectedTab]}
				</div>
			</Card>
		</div>
	);
}

export default memo(PostPollPraiseList);
